import { aiEnabled, chatJSON, clean } from "@/lib/llm";
import { overDailyBudget, rateLimited } from "@/lib/ratelimit";

/** Each run makes ~4-6 AI calls, so keep the site-wide total well inside the free tier. */
const RUNS_PER_DAY = 60;

/**
 * POST /api/agents  { task }  →  NDJSON stream of events
 *
 * A real (small) multi-agent loop:
 *   Pen (planner) → Scout (researcher) → Tick (checker) ⟲ one revision → Pen writes it up.
 * Each hand-off is streamed so the page can animate notes passing between them.
 */

export type AgentId = "pen" | "scout" | "tick";
export type AgentEvent =
  | { type: "thinking"; who: AgentId }
  | { type: "note"; from: AgentId; to: AgentId; text: string }
  | { type: "final"; title: string; answer: string }
  | { type: "error"; message: string };

const SHARED = `You are one of three tiny agents living on the portfolio site of Bhautik, an AI engineer.
The team: Pen (planner, writes the final answer), Scout (researcher), Tick (checker).
You have no internet access. Use general knowledge; when prices, hours or availability matter, say they are approximate.
Notes between agents are short, friendly, a little playful, like sticky notes between colleagues. No emoji. No markdown.
Always answer with a single JSON object.`;

const PLAN = `${SHARED}
You are Pen, the planner. Break the visitor's task into 2 or 3 concrete questions for Scout.
If the task is harmful, illegal, sexual, hateful, asks for personal data, or is not a task at all, set "refuse": true.
JSON: {"refuse": boolean, "note": "your note to Scout, max 20 words", "steps": ["question", ...]}`;

const RESEARCH = `${SHARED}
You are Scout, the researcher. Answer each of Pen's questions concretely and usefully for the visitor's task.
JSON: {"note": "your note to Tick, max 20 words", "findings": ["answer to question 1 (max 45 words)", ...]}`;

const CHECK = `${SHARED}
You are Tick, the checker. Check Scout's findings against the task: do they fit the constraints (budget, time, place, audience)? Anything wrong, vague or unsafe?
Be strict but fair. Approve if it is genuinely good.
JSON: {"ok": boolean, "note": "if ok: note to Pen saying it is good; if not: note to Scout saying exactly what to fix. Max 22 words"}`;

const WRITE = `${SHARED}
You are Pen. Write the final answer for the visitor using Scout's checked findings.
Plain, warm, specific. Use short lines; you may use "- " at the start of lines for a list. No markdown headings, no bold.
JSON: {"title": "max 6 words", "answer": "max 110 words"}`;

type Plan = { refuse: boolean; note: string; steps: string[] };
type Research = { note: string; findings: string[] };
type Check = { ok: boolean; note: string };
type Final = { title: string; answer: string };

const vPlan = (r: unknown): Plan | null => {
  const o = r as Record<string, unknown>;
  const note = clean(o?.note, 180);
  if (!note) return null;
  if (o.refuse === true) return { refuse: true, note, steps: [] };
  const steps = Array.isArray(o.steps) ? o.steps.map((s) => clean(s, 200)).filter(Boolean) : [];
  return steps.length ? { refuse: false, note, steps: steps.slice(0, 3) as string[] } : null;
};
const vResearch = (r: unknown): Research | null => {
  const o = r as Record<string, unknown>;
  const note = clean(o?.note, 180);
  const findings = Array.isArray(o?.findings) ? o.findings.map((s) => clean(s, 420)).filter(Boolean) : [];
  return note && findings.length ? { note, findings: findings as string[] } : null;
};
const vCheck = (r: unknown): Check | null => {
  const o = r as Record<string, unknown>;
  const note = clean(o?.note, 200);
  return note && typeof o.ok === "boolean" ? { ok: o.ok, note } : null;
};
const vFinal = (r: unknown): Final | null => {
  const o = r as Record<string, unknown>;
  const title = clean(o?.title, 70);
  const answer =
    typeof o?.answer === "string" ? o.answer.replace(/<[^>]*>/g, "").replace(/\*\*/g, "").trim().slice(0, 900) : "";
  return title && answer ? { title, answer } : null;
};

export async function POST(request: Request) {
  let task = "";
  try {
    const body = await request.json();
    task = typeof body?.task === "string" ? body.task : "";
  } catch {}
  task = task.replace(/\s+/g, " ").trim().slice(0, 160);

  if (task.length < 4) return Response.json({ error: "Give them a small job first." }, { status: 400 });
  if (!aiEnabled()) return Response.json({ error: "The agents are asleep. No AI key is set." }, { status: 503 });
  if (await rateLimited("agents", request, 5, 10 * 60 * 1000)) {
    return Response.json({ error: "They're tired. Give them a few minutes." }, { status: 429 });
  }
  if (await overDailyBudget("agents", RUNS_PER_DAY)) {
    return Response.json({ error: "They've clocked out for today. Back tomorrow." }, { status: 429 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: AgentEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      const fail = () => {
        emit({ type: "error", message: "Someone spilled coffee on the notes. Try again in a moment." });
        controller.close();
      };
      const T = `Visitor's task: """${task}"""`;

      try {
        emit({ type: "thinking", who: "pen" });
        const plan = await chatJSON({ system: PLAN, user: T, temperature: 0.6 }, vPlan);
        if (!plan) return fail();
        if (plan.refuse) {
          emit({ type: "final", title: "We'll pass on that one", answer: plan.note });
          return controller.close();
        }
        emit({ type: "note", from: "pen", to: "scout", text: plan.note });

        const questions = plan.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
        emit({ type: "thinking", who: "scout" });
        let research = await chatJSON(
          { system: RESEARCH, user: `${T}\nPen's questions:\n${questions}`, temperature: 0.7 },
          vResearch
        );
        if (!research) return fail();
        emit({ type: "note", from: "scout", to: "tick", text: research.note });

        const findingsText = (r: Research) => r.findings.map((f, i) => `${i + 1}. ${f}`).join("\n");
        emit({ type: "thinking", who: "tick" });
        let check = await chatJSON(
          { system: CHECK, user: `${T}\nQuestions:\n${questions}\nScout's findings:\n${findingsText(research)}`, temperature: 0.3 },
          vCheck
        );
        if (!check) return fail();

        if (!check.ok) {
          // One round of revision, then we ship
          emit({ type: "note", from: "tick", to: "scout", text: check.note });
          emit({ type: "thinking", who: "scout" });
          const revised = await chatJSON(
            {
              system: RESEARCH,
              user: `${T}\nPen's questions:\n${questions}\nYour previous findings:\n${findingsText(research)}\nTick's feedback: ${check.note}\nFix it.`,
              temperature: 0.6,
            },
            vResearch
          );
          if (revised) research = revised;
          emit({ type: "note", from: "scout", to: "tick", text: research.note });
          emit({ type: "thinking", who: "tick" });
          check = (await chatJSON(
            { system: CHECK, user: `${T}\nQuestions:\n${questions}\nScout's revised findings:\n${findingsText(research)}\nThis is the final round: approve unless something is clearly wrong.`, temperature: 0.3 },
            vCheck
          )) ?? { ok: true, note: "Better. Ship it." };
        }
        emit({ type: "note", from: "tick", to: "pen", text: check.note });

        emit({ type: "thinking", who: "pen" });
        const final = await chatJSON(
          { system: WRITE, user: `${T}\nChecked findings:\n${findingsText(research)}`, temperature: 0.7 },
          vFinal
        );
        if (!final) return fail();
        emit({ type: "final", ...final });
        controller.close();
      } catch (e) {
        console.error("[agents]", e);
        fail();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
