"use client";

import { useEffect, useRef, useState } from "react";
import { useAudience } from "@/components/audience/AudienceProvider";
import { RichText } from "@/components/audience/RichText";

type Project = {
  title: string;
  line: string;
  where: string;
  year: string;
  stack: string;
  Cover: () => React.ReactElement;
};

/* Small hand-composed covers: no stock images, no gradients-for-the-sake-of-it. */
const CoverFailures = () => (
  <svg viewBox="0 0 300 210" className="h-full w-full">
    <rect width="300" height="210" fill="#ece8df" />
    {Array.from({ length: 9 }).map((_, i) => (
      <line key={i} x1={30 + i * 30} y1="40" x2={30 + i * 30} y2="170" stroke="#121211" strokeOpacity=".08" />
    ))}
    <polyline points="30,140 60,128 90,132 120,110 150,118 180,96 210,160 240,92 270,80" fill="none" stroke="#121211" strokeWidth="2" />
    <circle cx="210" cy="160" r="5" fill="#ff4d00" />
    <circle cx="210" cy="160" r="17" fill="none" stroke="#ff4d00" strokeWidth="1.5" strokeDasharray="3 4" />
    <text x="160" y="190" fontSize="11" fontFamily="ui-monospace,monospace" fill="#121211">why? → schema drift</text>
  </svg>
);
const CoverTravel = () => (
  <svg viewBox="0 0 300 210" className="h-full w-full">
    <rect width="300" height="210" fill="#2b45ff" />
    <path d="M40 160 C 90 60, 150 190, 200 90 S 260 60, 265 45" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
    {[[40, 160], [118, 120], [200, 90], [265, 45]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="9" fill="#fff" />
        <text x={x} y={y + 4} fontSize="10" textAnchor="middle" fill="#2b45ff" fontFamily="ui-sans-serif">{i + 1}</text>
      </g>
    ))}
  </svg>
);
const CoverDatasets = () => (
  <svg viewBox="0 0 300 210" className="h-full w-full">
    <rect width="300" height="210" fill="#f3f1ec" />
    {Array.from({ length: 7 * 11 }).map((_, i) => {
      const x = 28 + (i % 11) * 23;
      const y = 32 + Math.floor(i / 11) * 22;
      const hot = [5, 17, 18, 29, 41, 42, 43, 60].includes(i);
      return <rect key={i} x={x} y={y} width="15" height="15" rx="2" fill={hot ? "#ff4d00" : "#121211"} fillOpacity={hot ? 1 : 0.1} />;
    })}
  </svg>
);
const CoverBall = () => (
  <svg viewBox="0 0 300 210" className="h-full w-full">
    <rect width="300" height="210" fill="#121211" />
    <circle cx="110" cy="105" r="62" fill="#ff6a2b" />
    <path d="M48 105 H172 M110 43 V167 M66 61 C 96 90, 96 120, 66 149 M154 61 C 124 90, 124 120, 154 149" stroke="#121211" strokeWidth="2.5" fill="none" />
    <text x="198" y="100" fontSize="34" fill="#fafaf7" fontFamily="Georgia,serif">0.71</text>
    <text x="200" y="122" fontSize="10" fill="#fafaf7" fillOpacity=".6" fontFamily="ui-monospace,monospace">p(home win)</text>
  </svg>
);
const CoverMeals = () => (
  <svg viewBox="0 0 300 210" className="h-full w-full">
    <rect width="300" height="210" fill="#d6e6c9" />
    {[70, 150, 230].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy="100" r="34" fill="#fafaf7" />
        <circle cx={x} cy="100" r="22" fill="none" stroke="#121211" strokeOpacity=".15" />
        <text x={x} y="160" fontSize="11" textAnchor="middle" fill="#121211" fontFamily="ui-monospace,monospace">{["92%", "87%", "81%"][i]}</text>
      </g>
    ))}
  </svg>
);

/** Touch screens have no hover: show the cover inline, and let it settle in as it scrolls into view. */
function InlineCover({ Cover, i }: { Cover: Project["Cover"]; i: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);
  const r = i % 2 ? 1.5 : -1.5;
  return (
    <div
      ref={el}
      aria-hidden
      className="mt-5 aspect-[10/7] w-full max-w-sm overflow-hidden rounded-[6px] shadow-[0_24px_48px_-24px_rgb(18_18_17/0.4)] transition-[opacity,transform] duration-700 [transition-timing-function:cubic-bezier(.2,1.1,.3,1)] [@media(hover:hover)]:hidden"
      style={{ opacity: seen ? 1 : 0, transform: seen ? `rotate(${r}deg)` : `translateY(24px) rotate(${r * 3}deg) scale(.96)` }}
    >
      <Cover />
    </div>
  );
}

const PROJECTS: Project[] = [
  {
    title: "Pipeline failure explainer",
    line: "An agent that reads a failed data pipeline run and tells you why. It got 29 of 30 past failures right.",
    where: "ProductSquads · 3E",
    year: "2026",
    stack: "Claude Agent SDK, MCP, FastAPI, Langfuse",
    Cover: CoverFailures,
  },
  {
    title: "AI travel planner",
    line: "A team of agents for places, itineraries, flights and hotels, with a router that decides who does what.",
    where: "Side project",
    year: "—",
    stack: "Agno, LangGraph",
    Cover: CoverTravel,
  },
  {
    title: "Datasetsmith",
    line: "Dataset management for a SaaS, with LLM checks that flag bad data before it ships.",
    where: "Datasetsmith",
    year: "2025",
    stack: "MERN, LangChain",
    Cover: CoverDatasets,
  },
  {
    title: "Game outcome predictor",
    line: "XGBoost tuned with Optuna, served as a real-time FastAPI endpoint.",
    where: "Side project",
    year: "—",
    stack: "XGBoost, Optuna, FastAPI",
    Cover: CoverBall,
  },
  {
    title: "Meal suggestions",
    line: "A small recommender, from scikit-learn pipeline to Streamlit front end.",
    where: "Side project",
    year: "—",
    stack: "scikit-learn, FastAPI, Streamlit",
    Cover: CoverMeals,
  },
];

export default function Work() {
  const [hover, setHover] = useState<number | null>(null);
  const { copy } = useAudience();
  const card = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // Card trails the cursor with a little lag, and leans into the movement
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
    };
    const W = 300;
    const H = 210;
    const GAP = 24;
    const TOP = 76; // stay clear of the fixed header
    const EDGE = 16;
    const loop = () => {
      const p = pos.current;
      // Where the card wants to be: right of the cursor, vertically centred on it,
      // flipped to the left near the right edge and clamped inside the viewport.
      let gx = p.tx + GAP;
      if (gx + W > window.innerWidth - EDGE) gx = p.tx - GAP - W;
      const gy = Math.min(Math.max(p.ty - H / 2, TOP), window.innerHeight - H - EDGE);
      const dx = gx - p.x;
      p.x += dx * 0.14;
      p.y += (gy - p.y) * 0.14;
      if (card.current) {
        const tilt = Math.max(-8, Math.min(8, dx * 0.08));
        card.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${tilt - 2}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    // Scrolling moves rows under a still cursor: re-check what is under it
    const onScroll = () => {
      const el = document.elementFromPoint(pos.current.tx, pos.current.ty);
      const row = el?.closest<HTMLElement>("[data-row]");
      setHover(row ? Number(row.dataset.row) : null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="work" className="px-5 py-28 sm:px-8 sm:py-40">
      <div className="mb-12 flex items-baseline justify-between border-b border-line pb-4 text-[13px] text-ink-soft">
        <span>Selected work</span>
        <span>{String(PROJECTS.length).padStart(2, "0")}</span>
      </div>

      <ul onPointerLeave={() => setHover(null)}>
        {PROJECTS.map((p, i) => (
          <li
            key={p.title}
            data-row={i}
            onPointerEnter={() => setHover(i)}
            className={`group grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-6 transition-opacity duration-300 lg:grid-cols-[3rem_1fr_16rem_4rem] lg:items-baseline sm:py-8 ${
              hover !== null && hover !== i ? "[@media(hover:hover)]:opacity-30" : ""
            }`}
          >
            <span className="pt-2 text-[13px] tabular-nums text-ink-soft lg:pt-0">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="display text-[clamp(2rem,5.5vw,4.5rem)] transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover:translate-x-3">
                {p.title}
              </h3>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                <RichText text={copy.projects[i] ?? p.line} />
              </p>
              <p className="mt-2 text-[13px] text-ink-soft/70 lg:hidden">
                {p.where}
                {p.year !== "—" && ` · ${p.year}`}
              </p>
              <InlineCover Cover={p.Cover} i={i} />
            </div>
            <span className="hidden text-[13px] leading-snug text-ink-soft lg:block">
              {p.where}
              <br />
              <span className="text-ink-soft/70">{p.stack}</span>
            </span>
            <span className="hidden text-right text-[13px] tabular-nums text-ink-soft lg:block">{p.year}</span>
          </li>
        ))}
      </ul>

      {/* Floating preview (devices that can hover) */}
      <div
        ref={card}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[210px] w-[300px] [@media(hover:hover)]:block"
      >
        {PROJECTS.map((p, i) => (
          <div
            key={p.title}
            className={`absolute inset-0 overflow-hidden rounded-[6px] shadow-[0_30px_60px_-20px_rgb(18_18_17/0.35)] transition-[opacity,transform] duration-300 ${
              hover === i ? "scale-100 opacity-100" : "scale-90 opacity-0"
            }`}
          >
            <p.Cover />
          </div>
        ))}
      </div>
    </section>
  );
}
