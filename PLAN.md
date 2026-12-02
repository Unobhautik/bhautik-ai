# bhautik.dev 2027 — Portfolio Plan

## 1. Where we are today

The current site (bhautikdev.vercel.app):
- Positions you as a **"Full Stack Developer – MERN / Django"**. Your resume says **AI Engineer – Agentic AI, GenAI & RAG**. The site is a role behind.
- Most of the content is rendered on the client. A plain fetch of the homepage returns only the text "Bhautik Prajapati", so crawlers, link previews and some recruiter tools see almost nothing.
- It uses a standard template layout (navbar, hero, tags, "View my work") that looks like many other dev portfolios.

## 2. The big idea

> **"The portfolio is an agent, and you can watch it think."**

Most AI-engineer portfolios list LangChain in a skills grid. This one *runs* an agent in front of the visitor, using the same patterns you use at work: tool calling, RAG, MCP, tracing, evals and guardrails. The 3D scene is tied to that agent: when it reasons, the visuals react.

Suggested headline: **"I build agents that explain themselves."** This connects to your real work (a failure-explainer agent that got 29 of 30 past failures right, plus Langfuse traces).

## 3. Signature features (what makes it different)

| # | Feature | What the visitor experiences | Why it matters for you |
|---|---------|------------------------------|------------------------|
| 1 | **Ask My Agent** (glass-box chat) | A chat docked on every page. Next to the answer, a **live trace panel** streams each step: intent router → retrieval (with the exact source chunks) → tool calls → answer, with tokens, latency and cost per span. | Shows agent design and observability at the same time. No one else shows the trace. |
| 2 | **3D Agent Graph** | In the 3D hero, a constellation of nodes (Router, Retriever, Tools, Judge). When the agent runs, the active node lights up and particles flow along the edges in real time. | The 3D work means something instead of being decoration. |
| 3 | **Recruiter Mode: JD → Fit Report** | Paste a job description. The agent maps each requirement to evidence from your experience and projects, with citations. It flags honest gaps and produces a one-page fit report the visitor can download as a PDF. | A tool recruiters can use themselves. It's memorable, useful and shareable. |
| 4 | **Portfolio as an MCP server** | `bhautik.dev/mcp`: anyone can connect Claude, Cursor or another MCP client and ask about you (`get_experience`, `search_projects`, `get_resume`). Also an A2A agent card at `/.well-known/agent.json` and `/llms.txt`. | It's on your resume (MCP, A2A), and here it's live. Very few portfolios can be queried by other agents. |
| 5 | **Public Evals page** | A scoreboard for the portfolio agent: a golden Q&A set scored by an LLM judge for correctness, grounding and refusal behavior, re-run in CI on every deploy, plus a history chart. | This is how you approach AI in production: measured, not just demoed. |
| 6 | **Agent actions on the site** | The agent can *do* things: "show me your best RAG project" scrolls to it and highlights it; "open resume" opens it; "book a call" opens the contact form already filled in. | Tool calling that the visitor can see happen. |
| 7 | **⌘K command palette** | Keyboard-first navigation that accepts natural language ("projects with XGBoost"). | A detail that shows care. |

| 8 | **"Run it on my device" mode** | A switch that loads a small open model straight into the visitor's browser (WebGPU) and runs the same agent locally, with no server involved. | Shows you understand inference, not just APIs. It also keeps the chat working when the free API quota runs out. |

Guardrails: answers come only from your content (anything else is refused politely), with prompt-injection checks and rate limiting per IP to stay inside the free quotas. If the free quota runs out, the site falls back to the in-browser model, then to cached answers.

## 4. Visual & motion direction (revised 2 Dec 2026)

The first dark, particle-based direction was rejected. The new direction:

- **Bright and minimal.** Warm white paper (`#FAFAF7`), near-black ink, and one small signal orange (a dot and a hand-drawn underline). Nothing else.
- **Editorial, human-made feel.** Big soft serif type, plain grids, small grotesk labels. No dev-template look: no mono "terminal" text, no gradients, no badges.
- **Fonts:** **Fraunces** (soft, slightly wonky optical serif) for display and reading text, **Schibsted Grotesk** for UI and small text. Both free.
- **Hero:** the line "I build AI that people actually use." set huge in serif, with a **glass object the visitor moves around**. It refracts the letters in real time; clicking it changes its shape (torus → pebble → pill).
- **Details people play with:** project rows that show a hand-composed preview card trailing the cursor, a self-drawing underline, a live Ahmedabad clock, and a copy-email button.
- **The AI tool stays in the plan**, but it should be presented quietly and minimally, not as the theme of the whole site.

## 5. Tech stack

**Frontend**
- **Next.js (latest stable at scaffold time, 16.x+)**: App Router, React 19 Server Components, Turbopack, Cache Components/PPR. All content is server-rendered, which fixes the SEO issue.
- **TypeScript**, **Tailwind CSS v4**
- **three.js + React Three Fiber + drei + postprocessing**, with custom GLSL/TSL shaders
- **GSAP** (ScrollTrigger, SplitText; now free) + **Lenis** smooth scroll; **Motion** for UI transitions
- **MDX** for project case studies and an optional blog

**Backend: $0, everything in one Next.js app on Vercel's free Hobby plan**

| Need | Free choice | Notes |
|------|-------------|-------|
| Hosting | **Vercel Hobby** | Free for personal, non-commercial sites. Keep `bhautikdev.vercel.app` (a custom domain costs money). |
| Agent API | **Next.js Route Handlers** with streaming | Included in hosting. |
| Main LLM | **Groq free tier** (open models such as Llama / GPT-OSS / Qwen) | Very fast, which suits a live trace. Has per-minute and per-day request limits. |
| Backup LLM | **Google Gemini API free tier** (Flash models) | Used automatically if Groq's limit is reached. Free-tier prompts may be used by Google to improve its models, so only public portfolio content is sent. |
| Last-resort LLM | **In-browser model** via WebLLM / Transformers.js | Runs on the visitor's GPU. Free and has no limits. |
| RAG embeddings | **Transformers.js** (a small open embedding model) | Embeddings are computed at build time and stored as a JSON file in the repo. Your content is small, so **no database is needed**. |
| Tracing | **Langfuse Cloud Hobby** (free tier) | Your own tool. The public trace panel streams the same span data. |
| Rate limiting / cache | **Upstash Redis free tier** | Keeps each visitor within the free LLM quotas. |
| Contact form | **Web3Forms** or **Resend free tier** | Email goes to your inbox. |
| MCP server | `/mcp` route (MCP TypeScript SDK) | Free, runs on the same deploy. |
| CI + evals | **GitHub Actions** | Free for public repos. Evals use the Groq free tier, with a small golden set (~20–30 questions). |
| Analytics | **Vercel Web Analytics** (Hobby allowance) | Free. |
| Fonts, three.js, GSAP | All free / open source | GSAP is now 100% free, including its plugins. |

Free tiers change over time, so I'll check every limit when we set them up. The site never stores a credit card anywhere. If any service starts asking for one, we swap it out.

*Python option:* also possible for $0. A FastAPI agent can run as Python functions on the same Vercel Hobby project, which is more "on-brand" with your resume. TypeScript stays simpler and faster, so it's still my recommendation.

## 6. Site map

```
/                 Hero (3D) → intro → agent console → selected work → run-log experience → stack → contact
/work/[slug]      Case studies (Pipeline Failure Explainer*, AI Travel Planner, Datasetsmith, Basketball Predictor, Meal Suggester)
/agent            Full-screen agent console with the expanded trace view
/fit              Recruiter Mode (JD → Fit Report)
/evals            Public eval scoreboard
/about            Story, education, now/next
/resume           Web resume + PDF download
/mcp              MCP endpoint + "connect me to your Claude" docs
/llms.txt, /.well-known/agent.json
```
\*Written as a sanitized write-up of the 3E failure-explainer agent, with no client data.

## 7. Build phases

| Phase | Deliverable | Est. |
|-------|-------------|------|
| **0. Direction** | Moodboard, color and font lock, a 3D hero prototype in the browser for your sign-off | 1–2 days |
| **1. Foundation** | Next.js scaffold, design tokens, layout, MDX content from your resume, all pages server-rendered, SEO/OG images | 2–3 days |
| **2. 3D & motion** | Particle hero, scroll-driven camera story, agent graph scene, reduced-motion/mobile fallbacks | 4–5 days |
| **3. Agent core** | RAG over your content, tools, streaming chat, live trace panel wired to the 3D graph, guardrails and rate limits | 4–5 days |
| **4. Differentiators** | Recruiter Mode + PDF, MCP server + A2A card, evals pipeline + /evals page, ⌘K palette | 3–4 days |
| **5. Polish & launch** | Performance and accessibility pass, cross-device QA, analytics, custom domain, launch | 2–3 days |

## 8. What I need from you

1. **Free accounts** (no card needed): Groq, Google AI Studio, Langfuse, Upstash, Web3Forms. You create these and paste the keys into `.env.local` yourself; I never handle them.
2. **Content:** a photo (optional), real links for projects (GitHub/demos), and anything you're allowed to say about the 3E agent.
3. **Accent color:** acid lime vs. electric violet (I'll show both in Phase 0).
