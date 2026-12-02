/**
 * Everything the "Read this site as…" dial can rewrite.
 *
 * Markup inside strings (kept tiny on purpose):
 *   *word*   → italic
 *   ~phrase~ → hand-drawn underline (use once, in `about`)
 * The third hero line is always set in italic.
 */

export type SiteCopy = {
  hero: [string, string, string];
  heroNote: string;
  about: string;
  projects: [string, string, string, string, string];
  contact: string;
};

export type PresetId = "everyone" | "mom" | "recruiter" | "founder" | "engineer";

/** The only facts a rewrite may use. Rewrites change wording, never facts. */
export const FACTS = `
Name: Bhautik Prajapati. AI engineer based in Ahmedabad, India.
3+ years in software and AI engineering, 2+ years building LLM applications and agentic systems.
Skills: Python, SQL, C#, TypeScript; RAG pipelines, embeddings, LangGraph, LangChain, Agno, CrewAI, Claude Agent SDK, MCP, A2A, tool calling, prompt engineering, LLM evals with judge models, guardrails, Langfuse observability; scikit-learn, XGBoost, LightGBM, Optuna; FastAPI, Django, .NET 8/10, Node.js; SQL Server, PostgreSQL, MongoDB, Supabase; AWS, Azure DevOps, Docker, GCP, Vercel; React, Next.js.
Experience:
- AI Engineer, ProductSquads (client 3E, regulatory and chemical compliance data), Jun–Dec 2026: built an agent that explains why data pipeline runs fail (Python, FastAPI, Claude Agent SDK, MCP, Langfuse), right on 29 of 30 past failures; built read-only MCP tools for SQL Server and AWS and an assistant for the weekly data release checklist; moved a shared API to .NET 10 with no rollback.
- AI/ML Engineer, Zymr Systems, Oct 2025–Jun 2026: fine-tuned models, tracked accuracy/latency/cost, built REST APIs around AI inference, observability for agent workflows.
- AI / MERN Developer, Datasetsmith, Jan–Oct 2025: LangChain ReAct agents, dataset ingestion APIs, LLM-assisted data quality checks, React/Redux UIs.
- MERN Developer, Pavans Group, 2024. Full Stack Developer (part time), Anant Soft Computing, 2022–2023.
Projects (in this order):
1. Pipeline failure explainer (the ProductSquads agent above).
2. AI travel planner: hierarchical multi-agent system (location discovery, itinerary, flights, hotels) with an intent router, self-reflection checks and MCP-style tools. Agno, LangGraph.
3. Datasetsmith: data management and analytics for a dataset SaaS with LangChain tool calling.
4. Game outcome predictor: XGBoost tuned with Optuna, real-time predictions via FastAPI.
5. Meal suggestions: scikit-learn recommender, FastAPI backend, Streamlit front end.
Education: B.Tech Computer Science, GSFC University, 2021–2025.
`.trim();

export const PRESETS: Record<PresetId, { label: string; copy: SiteCopy }> = {
  everyone: {
    label: "Everyone",
    copy: {
      hero: ["I build AI", "that people", "actually use."],
      heroNote: "AI engineer working on LLM apps, agents and RAG.",
      about:
        "I'm Bhautik, an AI engineer in Ahmedabad. For three years I've turned fuzzy business problems into software that works, lately with LLMs and agents. I care most about ~the unglamorous parts~: evals, tracing, and the thing still working *next Tuesday*.",
      projects: [
        "An agent that reads a failed data pipeline run and tells you why. It got 29 of 30 past failures right.",
        "A team of agents for places, itineraries, flights and hotels, with a router that decides who does what.",
        "Dataset management for a SaaS, with LLM checks that flag bad data before it ships.",
        "XGBoost tuned with Optuna, served as a real-time FastAPI endpoint.",
        "A small recommender, from scikit-learn pipeline to Streamlit front end.",
      ],
      contact: "Have something people *should* be using?",
    },
  },
  mom: {
    label: "My mom",
    copy: {
      hero: ["I teach", "computers to", "be helpful."],
      heroNote: "Yes, this is my actual job.",
      about:
        "I'm Bhautik. I build computer programs that can read, answer questions and do small jobs on their own, a bit like a very patient assistant. Companies use them to save hours of boring work. The part I'm proudest of is ~making sure they don't break~, even when nobody is watching. And yes, I *am* eating properly.",
      projects: [
        "When a company's computer jobs fail overnight, this program reads what happened and explains why in plain words. It was right 29 times out of 30.",
        "Tell it where you want to go, and a small team of helper programs finds places, plans the days, and looks up flights and hotels.",
        "A website where companies keep huge piles of data. I added a helper that spots mistakes before anyone else does.",
        "It looks at past basketball games and guesses who will win the next one, and it answers in a blink.",
        "It suggests what to eat based on what you like. Like you, except it doesn't ask twice.",
      ],
      contact: "Call me. Or *email*, if you must.",
    },
  },
  recruiter: {
    label: "A recruiter",
    copy: {
      hero: ["AI engineer", "with 3+ years", "of shipping."],
      heroNote: "LLM apps, agents, RAG, MCP. Python, FastAPI, .NET. Ahmedabad, India.",
      about:
        "AI engineer with 3+ years in software and 2+ in LLM applications and agents. Most recently at ProductSquads, building agents with the Claude Agent SDK and MCP for a compliance-data client. Strongest at taking AI from ~prototype to production~: evals, guardrails and tracing with Langfuse. Comfortable across *Python, .NET and React*.",
      projects: [
        "Root-cause agent for failed data pipeline runs. Python, FastAPI, Claude Agent SDK, MCP, Langfuse. 29/30 correct on historical failures.",
        "Hierarchical multi-agent system with intent-based routing, self-reflection checks and MCP-style tool interfaces.",
        "Data management and analytics for a dataset SaaS, with LangChain tool calling in the processing pipeline.",
        "End-to-end ML: feature engineering, XGBoost tuned with Optuna, real-time predictions via FastAPI.",
        "Scikit-learn recommendation pipeline with a FastAPI backend, Streamlit UI and accuracy evaluation.",
      ],
      contact: "Hiring for AI? I'm *one email* away.",
    },
  },
  founder: {
    label: "A founder",
    copy: {
      hero: ["AI your team", "will actually", "keep using."],
      heroNote: "From fuzzy idea to a working AI feature, without the hype.",
      about:
        "I'm Bhautik. I help teams find the one AI feature worth building, then build it properly. I've shipped agents that explain production failures, an assistant that runs a weekly release checklist, and data tools for a SaaS. I'll tell you ~when AI isn't the answer~, and when it is, I make sure it's *measured* before it launches.",
      projects: [
        "Turned digging through logs after a failed data run into reading one clear answer. Right on 29 of 30 past cases.",
        "Splits one messy request, a whole trip, across specialised agents and puts the answer back together.",
        "Helped a dataset SaaS catch bad data automatically, so customers trust what they download.",
        "A small, fast prediction service: the kind of model you can actually put behind an API.",
        "A recommender built end to end, from the model to a UI people can click.",
      ],
      contact: "Got a problem that *might* need AI? Let's find out.",
    },
  },
  engineer: {
    label: "An engineer",
    copy: {
      hero: ["Agents, RAG,", "evals, traces", "and uptime."],
      heroNote: "Claude Agent SDK, MCP, LangGraph, FastAPI, Langfuse. Python first, .NET when needed.",
      about:
        "I'm Bhautik. I build LLM systems in Python: RAG pipelines, LangGraph and Agno multi-agent setups, MCP tool servers, and the eval harness around them, with LLM judges and Langfuse tracing for tokens, cost and latency. My bias: ~read-only tools first~, measure before you prompt-tune, and treat the agent like any other service. *It needs tests.*",
      projects: [
        "Claude Agent SDK agent with read-only MCP tools over SQL Server and AWS, traced in Langfuse. 29/30 on a historical failure set.",
        "Agno + LangGraph hierarchy: intent router → discovery, itinerary, flights, hotels, with a self-reflection loop on outputs.",
        "MERN app with LangChain tool calling for LLM-assisted data quality checks during ingestion.",
        "Feature engineering → XGBoost with an Optuna search → FastAPI endpoint for real-time inference.",
        "Scikit-learn pipeline, FastAPI service, Streamlit front end, offline accuracy metrics.",
      ],
      contact: "Want to compare *eval setups*? I'm always up for it.",
    },
  },
};

export const DEFAULT_COPY = PRESETS.everyone.copy;

export const HERO_LINE_MAX = 14;
