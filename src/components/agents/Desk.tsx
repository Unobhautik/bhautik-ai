"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentEvent, AgentId } from "@/app/api/agents/route";
import Character, { AGENTS } from "./Character";

const EXAMPLES = [
  "Plan a Saturday in Ahmedabad under ₹500",
  "Name my new chai stall",
  "A 2-week plan to learn SQL",
  "Gift ideas for a dad who has everything",
];

type Note = { id: number; from: AgentId; to: AgentId; text: string };
type Final = { title: string; answer: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Desk({ aiOn }: { aiOn: boolean }) {
  const [task, setTask] = useState("");
  const [running, setRunning] = useState(false);
  const [thinking, setThinking] = useState<AgentId | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [final, setFinal] = useState<Final | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const flights = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const nid = useRef(0);
  const log = useRef<HTMLOListElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [notes, final]);

  /** Animate a paper slip flying from one character to another. */
  async function fly(from: AgentId, to: AgentId, text: string) {
    const host = flights.current;
    const box = stage.current?.getBoundingClientRect();
    if (!host || !box) return;
    const a = AGENTS[from].pos;
    const b = AGENTS[to].pos;
    const slip = document.createElement("div");
    slip.className =
      "pointer-events-none absolute left-0 top-0 w-36 rounded-[3px] px-2.5 py-2 font-hand text-[19px] leading-[1.05] shadow-[0_10px_24px_-10px_rgb(18_18_17/0.4)]";
    slip.style.background = AGENTS[from].tint;
    slip.textContent = text.length > 60 ? text.slice(0, 58) + "…" : text;
    host.appendChild(slip);
    const x = (p: number) => (p / 100) * box.width - 72;
    const y = (p: number) => (p / 100) * box.height - 40;
    const midX = (x(a.x) + x(b.x)) / 2;
    const midY = Math.min(y(a.y), y(b.y)) - 60;
    const anim = slip.animate(
      [
        { transform: `translate(${x(a.x)}px, ${y(a.y)}px) rotate(-8deg) scale(.6)`, opacity: 0 },
        { transform: `translate(${x(a.x)}px, ${y(a.y) - 30}px) rotate(-4deg) scale(1)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${midX}px, ${midY}px) rotate(6deg) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x(b.x)}px, ${y(b.y) - 20}px) rotate(-3deg) scale(.85)`, opacity: 1, offset: 0.9 },
        { transform: `translate(${x(b.x)}px, ${y(b.y)}px) rotate(0deg) scale(.5)`, opacity: 0 },
      ],
      { duration: 1500, easing: "cubic-bezier(.45,.05,.35,1)" }
    );
    await anim.finished.catch(() => undefined);
    slip.remove();
  }

  async function start(job: string) {
    const t = job.trim();
    if (!t || running || !aiOn) return;
    const me = ++run.current;
    setTask(t);
    setRunning(true);
    setNotes([]);
    setFinal(null);
    setError(null);
    setThinking(null);

    // Events are played one at a time so every hand-off is readable
    const queue: AgentEvent[] = [];
    let done = false;
    const player = (async () => {
      while (!done || queue.length) {
        const e = queue.shift();
        if (!e) {
          await sleep(60);
          continue;
        }
        if (me !== run.current) return;
        if (e.type === "thinking") {
          setThinking(e.who);
          await sleep(500);
        } else if (e.type === "note") {
          setThinking(null);
          await fly(e.from, e.to, e.text);
          setNotes((n) => [...n, { id: ++nid.current, from: e.from, to: e.to, text: e.text }]);
          await sleep(250);
        } else if (e.type === "final") {
          setThinking(null);
          setFinal({ title: e.title, answer: e.answer });
        } else if (e.type === "error") {
          setThinking(null);
          setError(e.message);
        }
      }
    })();

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: t }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        queue.push({ type: "error", message: j.error ?? "Something went wrong." });
      } else {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done: end } = await reader.read();
          if (end) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const l of lines) if (l.trim()) queue.push(JSON.parse(l));
        }
      }
    } catch {
      queue.push({ type: "error", message: "Lost the connection. Try again?" });
    }
    done = true;
    await player;
    if (me === run.current) {
      setThinking(null);
      setRunning(false);
    }
  }

  const lines = final?.answer
    .split(/\n|\s(?=- )/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-[radial-gradient(rgb(18_18_17/0.09)_1px,transparent_1px)] [background-size:18px_18px]">
      <div className="grid lg:grid-cols-[1.35fr_1fr]">
        {/* Stage */}
        <div className="relative border-b border-line lg:border-b-0 lg:border-r">
          <div ref={stage} className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
            {(Object.keys(AGENTS) as AgentId[]).map((id) => (
              <div
                key={id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${AGENTS[id].pos.x}%`, top: `${AGENTS[id].pos.y}%` }}
              >
                <Character id={id} thinking={thinking === id} />
              </div>
            ))}
            <div ref={flights} className="pointer-events-none absolute inset-0" />
            {!running && !notes.length && !final && (
              <p className="absolute inset-x-0 bottom-4 text-center font-hand text-[22px] text-ink-soft">
                they&apos;re bored. give them something to do ↓
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              start(task);
            }}
            className="border-t border-line bg-paper/80 p-4 backdrop-blur-sm sm:p-5"
          >
            <label className="flex items-center gap-3 rounded-full border border-line bg-paper py-1.5 pl-5 pr-1.5 focus-within:border-ink/40">
              <input
                value={task}
                onChange={(e) => setTask(e.target.value)}
                maxLength={160}
                disabled={!aiOn}
                placeholder="Give them a small job…"
                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-soft/60"
              />
              <button
                type="submit"
                disabled={!aiOn || running || !task.trim()}
                className="shrink-0 rounded-full bg-ink px-4 py-2 text-[14px] text-paper transition-opacity disabled:opacity-30"
              >
                {running ? "Working…" : "Hand it over"}
              </button>
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  disabled={!aiOn || running}
                  onClick={() => start(ex)}
                  className="rounded-full border border-line px-3 py-1 text-[13px] text-ink-soft transition-colors hover:border-ink/40 hover:text-ink disabled:opacity-40"
                >
                  {ex}
                </button>
              ))}
            </div>
            {!aiOn && <p className="mt-3 text-[13px] text-ink-soft">The agents wake up once an AI key is set.</p>}
          </form>
        </div>

        {/* Notes + result */}
        <ol ref={log} className="max-h-[560px] space-y-3 overflow-y-auto p-4 sm:p-6" aria-live="polite" data-lenis-prevent>
          {!notes.length && !final && !error && (
            <li className="pt-6 text-[14px] leading-relaxed text-ink-soft">
              Their notes to each other land here, so you can see who did what. They&apos;re real
              agents: Pen plans, Scout looks things up, Tick checks the work and sends it back if it&apos;s
              not good enough.
            </li>
          )}
          {notes.map((n, i) => (
            <li
              key={n.id}
              className="card-land w-[88%] rounded-[3px] px-3.5 py-2.5 shadow-[0_8px_20px_-12px_rgb(18_18_17/0.4)] odd:ml-auto"
              style={{ background: AGENTS[n.from].tint, "--r": `${i % 2 ? 1.2 : -1.2}deg` } as React.CSSProperties}
            >
              <p className="text-[11px] text-ink-soft">
                {AGENTS[n.from].name} → {AGENTS[n.to].name}
              </p>
              <p className="font-hand text-[22px] leading-[1.05]">{n.text}</p>
            </li>
          ))}
          {error && <li className="text-[14px] text-signal">{error}</li>}
          {final && (
            <li className="card-land relative rounded-[4px] border border-line bg-paper p-5 shadow-[0_18px_40px_-20px_rgb(18_18_17/0.45)]" style={{ "--r": "0deg" } as React.CSSProperties}>
              <span className="absolute -right-2 -top-3 rotate-12 rounded-full border-2 border-[#3c7d55] px-2.5 py-0.5 font-hand text-[18px] text-[#3c7d55]">
                checked by Tick ✓
              </span>
              <p className="display text-[28px] leading-tight">{final.title}</p>
              <div className="mt-3 space-y-1.5 text-[15px] leading-relaxed">
                {lines?.map((l, i) => (
                  <p key={i} className={l.startsWith("- ") ? "pl-4 -indent-4" : ""}>
                    {l.startsWith("- ") ? "– " + l.slice(2) : l}
                  </p>
                ))}
              </div>
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
