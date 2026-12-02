import type { Motif as MotifId } from "@/lib/postcard-design";

/** Small hand-drawn illustrations. Everything uses currentColor so palettes can tint them. */
export default function Motif({ id, className = "" }: { id: MotifId; className?: string }) {
  const s = { stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const f = { fill: "currentColor" };
  let body: React.ReactNode;
  switch (id) {
    case "sun":
      body = (
        <>
          <circle cx="50" cy="52" r="17" {...f} />
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <path key={i} d={`M${50 + Math.cos(a) * 25} ${52 + Math.sin(a) * 25} L${50 + Math.cos(a) * (33 + (i % 2) * 5)} ${52 + Math.sin(a) * (33 + (i % 2) * 5)}`} {...s} />;
          })}
        </>
      );
      break;
    case "moon":
      body = (
        <>
          <path d="M60 20 C 40 24, 30 44, 36 62 C 42 78, 62 86, 78 76 C 58 76, 44 60, 46 42 C 47 32, 52 25, 60 20 Z" {...f} />
          <path d="M22 26 l3 0 M23.5 24.5 l0 3 M80 34 l3 0 M81.5 32.5 l0 3 M26 74 l2 0" {...s} strokeWidth={2.5} />
        </>
      );
      break;
    case "mountain":
      body = (
        <>
          <path d="M8 80 L 38 34 L 52 52 L 64 38 L 92 80 Z" {...f} />
          <path d="M38 34 L 31 45 L 37 43 L 42 47 L 45 43 Z" fill="var(--card)" />
          <circle cx="74" cy="22" r="7" {...s} />
        </>
      );
      break;
    case "wave":
      body = (
        <>
          <path d="M8 56 C 18 44, 28 44, 36 56 S 54 68, 62 56 S 80 44, 92 56" {...s} strokeWidth={4} />
          <path d="M8 72 C 18 60, 28 60, 36 72 S 54 84, 62 72 S 80 60, 92 72" {...s} strokeWidth={4} />
          <path d="M60 22 C 66 18, 72 18, 76 24" {...s} />
          <path d="M70 30 C 74 27, 78 27, 81 31" {...s} />
        </>
      );
      break;
    case "plant":
      body = (
        <>
          <path d="M34 66 L 66 66 L 61 88 L 39 88 Z" {...f} />
          <path d="M50 66 C 50 50, 50 40, 50 26" {...s} />
          <path d="M50 46 C 38 46, 30 38, 28 28 C 40 28, 48 34, 50 46 Z" {...f} />
          <path d="M50 38 C 60 38, 70 30, 72 18 C 60 18, 52 26, 50 38 Z" {...f} />
        </>
      );
      break;
    case "coffee":
      body = (
        <>
          <path d="M24 42 L 70 42 L 66 82 C 65 86, 62 88, 58 88 L 36 88 C 32 88, 29 86, 28 82 Z" {...f} />
          <path d="M70 50 C 82 50, 84 68, 68 70" {...s} />
          <path d="M38 34 C 34 28, 42 24, 38 16 M50 34 C 46 28, 54 24, 50 16 M62 34 C 58 28, 66 24, 62 16" {...s} strokeWidth={2.5} />
        </>
      );
      break;
    case "rocket":
      body = (
        <>
          <path d="M50 10 C 64 22, 68 44, 62 68 L 38 68 C 32 44, 36 22, 50 10 Z" {...f} />
          <circle cx="50" cy="38" r="6" fill="var(--card)" />
          <path d="M38 56 L 26 72 L 38 68 Z M62 56 L 74 72 L 62 68 Z" {...f} />
          <path d="M44 74 C 44 82, 50 88, 50 92 C 50 88, 56 82, 56 74" {...s} />
        </>
      );
      break;
    case "bird":
      body = (
        <>
          <path d="M14 52 C 26 40, 38 42, 46 52 C 54 40, 70 36, 86 44 C 72 46, 62 54, 56 64 C 48 56, 32 52, 14 52 Z" {...f} />
          <path d="M24 78 C 28 74, 32 74, 36 78 C 40 74, 44 74, 48 78" {...s} strokeWidth={2.5} />
        </>
      );
      break;
    case "city":
      body = (
        <>
          <path d="M10 86 L 10 50 L 26 50 L 26 30 L 42 30 L 42 58 L 54 58 L 54 22 L 72 22 L 72 46 L 90 46 L 90 86 Z" {...f} />
          {[[30, 38], [36, 38], [30, 46], [58, 30], [64, 30], [58, 38], [64, 46], [78, 54], [84, 62], [16, 58]].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="3" height="4" fill="var(--card)" />
          ))}
        </>
      );
      break;
    case "heart":
      body = <path d="M50 84 C 22 64, 12 48, 18 34 C 24 20, 42 20, 50 36 C 58 20, 76 20, 82 34 C 88 48, 78 64, 50 84 Z" {...f} />;
      break;
    case "star":
      body = (
        <>
          <path d="M50 12 L 60 40 L 90 41 L 66 58 L 75 87 L 50 70 L 25 87 L 34 58 L 10 41 L 40 40 Z" {...f} />
        </>
      );
      break;
    case "book":
      body = (
        <>
          <path d="M50 30 C 40 24, 24 22, 12 26 L 12 78 C 24 74, 40 76, 50 82 Z" {...f} />
          <path d="M50 30 C 60 24, 76 22, 88 26 L 88 78 C 76 74, 60 76, 50 82 Z" {...f} opacity={0.75} />
          <path d="M50 30 L 50 82" stroke="var(--card)" strokeWidth={2} />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {body}
    </svg>
  );
}
