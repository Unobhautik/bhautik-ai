import type { AgentId } from "@/app/api/agents/route";

export const AGENTS: Record<
  AgentId,
  { name: string; role: string; color: string; tint: string; pos: { x: number; y: number } }
> = {
  pen: { name: "Pen", role: "plans & writes", color: "#2b45ff", tint: "#eef1ff", pos: { x: 17, y: 64 } },
  scout: { name: "Scout", role: "looks things up", color: "#ff6a2b", tint: "#fff1ea", pos: { x: 50, y: 26 } },
  tick: { name: "Tick", role: "checks the work", color: "#3c7d55", tint: "#eaf4ec", pos: { x: 83, y: 64 } },
};

const INK = "#121211";

function Eyes({ y = 38 }: { y?: number }) {
  return (
    <g fill={INK}>
      <ellipse className="agent-eye" cx="40" cy={y} rx="3.2" ry="4.2" />
      <ellipse className="agent-eye" cx="58" cy={y} rx="3.2" ry="4.2" />
    </g>
  );
}

/** Hand-drawn little characters. Slightly wobbly on purpose. */
function Body({ id }: { id: AgentId }) {
  const c = AGENTS[id].color;
  if (id === "pen")
    return (
      <>
        <path d="M27 18 C 40 13, 60 14, 71 19 C 74 40, 75 62, 71 82 C 56 86, 40 86, 26 81 C 23 60, 23 38, 27 18 Z" fill={c} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="33" y="28" width="32" height="22" rx="9" fill="#fafaf7" stroke={INK} strokeWidth="1.6" />
        <Eyes y={39} />
        <path d="M42 60 C 47 64, 53 64, 57 60" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* pencil */}
        <g transform="rotate(28 86 52)">
          <rect x="80" y="28" width="9" height="40" rx="1.5" fill="#ffcf4a" stroke={INK} strokeWidth="1.8" />
          <path d="M80 68 L 84.5 78 L 89 68 Z" fill="#f3d9b5" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M83.4 75.5 L 84.5 78 L 85.6 75.5 Z" fill={INK} />
        </g>
        <path d="M71 50 C 76 52, 79 54, 81 57" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    );
  if (id === "scout")
    return (
      <>
        <path d="M49 14 C 70 13, 82 30, 81 50 C 80 71, 66 85, 48 85 C 29 85, 16 70, 17 49 C 18 28, 31 15, 49 14 Z" fill={c} stroke={INK} strokeWidth="2.2" />
        <circle cx="49" cy="40" r="15" fill="#fafaf7" stroke={INK} strokeWidth="1.6" />
        <Eyes y={40} />
        <path d="M43 62 C 47 65, 52 65, 55 62" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* magnifying glass */}
        <circle cx="86" cy="64" r="10" fill="#dff3ff" fillOpacity=".7" stroke={INK} strokeWidth="2.2" />
        <path d="M93 71 L 100 79" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M78 58 C 76 56, 75 54, 76 52" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </>
    );
  return (
    <>
      <path d="M49 13 C 53 13, 56 17, 60 24 L 81 70 C 84 77, 80 84, 72 84 L 26 84 C 18 84, 14 77, 17 70 L 38 24 C 42 17, 45 13, 49 13 Z" fill={c} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="34" y="44" width="30" height="18" rx="8" fill="#fafaf7" stroke={INK} strokeWidth="1.6" />
      <Eyes y={53} />
      <path d="M44 72 C 47 74, 51 74, 54 72" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* check badge */}
      <circle cx="84" cy="40" r="11" fill="#fafaf7" stroke={INK} strokeWidth="2" />
      <path d="M79 40 L 83 44.5 L 90 35.5" stroke={c} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

export default function Character({ id, thinking }: { id: AgentId; thinking: boolean }) {
  const a = AGENTS[id];
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {/* thought bubble */}
        <div
          className={`absolute -top-7 left-1/2 flex -translate-x-1/2 gap-1 rounded-full border border-line bg-paper px-2.5 py-1.5 shadow-sm transition-all duration-300 ${
            thinking ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="think-dot size-1.5 rounded-full bg-ink" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <svg viewBox="0 0 104 92" className={`h-[clamp(64px,9vw,104px)] w-auto overflow-visible ${thinking ? "agent-bob" : ""}`}>
          <ellipse cx="49" cy="89" rx="26" ry="3.5" fill={INK} opacity=".08" />
          <Body id={id} />
        </svg>
      </div>
      <p className="mt-1 font-hand text-[26px] leading-none">{a.name}</p>
      <p className="text-[11px] text-ink-soft">{a.role}</p>
    </div>
  );
}
