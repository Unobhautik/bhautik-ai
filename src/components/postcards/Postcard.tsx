"use client";

import { useState } from "react";
import { PALETTES, type Postcard as Card } from "@/lib/postcard-design";
import Motif from "./Motif";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/** Deterministic small tilt per card so the wall looks hand-pinned. */
export function tilt(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 60) - 30) / 10; // -3..3 deg
}

export function Stamp({ card, className = "" }: { card: Pick<Card, "motif" | "palette" | "stamp">; className?: string }) {
  const [bg, fg] = PALETTES[card.palette];
  return (
    <div
      className={`rounded-[2px] border-[3px] border-dotted border-[#fffdf8] p-[3px] shadow-[0_1px_3px_rgb(18_18_17/0.25)] ${className}`}
      style={{ background: "#fffdf8" }}
    >
      <div className="flex h-full flex-col items-center justify-between px-1 pb-1 pt-1.5" style={{ background: bg, color: fg, ["--card" as string]: bg }}>
        <Motif id={card.motif} className="w-[70%]" />
        <span className="line-clamp-2 w-full break-words text-center text-[7px] font-semibold uppercase leading-[1.15] tracking-wide">{card.stamp}</span>
      </div>
    </div>
  );
}

function Postmark({ city, date }: { city: string; date: string }) {
  return (
    <svg viewBox="0 0 120 70" className="pointer-events-none absolute right-10 top-12 w-[46%] rotate-[-8deg] text-ink/45" aria-hidden>
      <circle cx="35" cy="35" r="27" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="35" cy="35" r="20" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <text x="35" y="31" textAnchor="middle" fontSize="7" fill="currentColor" fontFamily="ui-sans-serif" letterSpacing=".5">
        {(city || "SOMEWHERE").toUpperCase().slice(0, 12)}
      </text>
      <text x="35" y="42" textAnchor="middle" fontSize="6.5" fill="currentColor" fontFamily="ui-monospace,monospace">
        {date}
      </text>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M66 ${20 + i * 9} c 8 -5, 14 5, 22 0 s 14 5, 22 0`} fill="none" stroke="currentColor" strokeWidth="1.3" />
      ))}
    </svg>
  );
}

export default function Postcard({ card, fresh = false }: { card: Card; fresh?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const [bg, fg] = PALETTES[card.palette];
  const r = tilt(card.id);
  const date = fmt.format(new Date(card.createdAt));

  return (
    <div
      className={`group relative [perspective:1400px] ${fresh ? "card-land" : ""}`}
      style={{ "--r": `${r}deg`, transform: `rotate(${r}deg)` } as React.CSSProperties}
    >
      {/* tape */}
      <span
        aria-hidden
        className="absolute -top-3 left-1/2 z-10 h-6 w-20 -translate-x-1/2 rotate-[-4deg] bg-[#efe6c8]/80 shadow-[0_1px_2px_rgb(18_18_17/0.12)] mix-blend-multiply"
      />
      <button
        onClick={() => setFlipped((f) => !f)}
        aria-label={`Postcard from ${card.name}. ${flipped ? "Show message" : "Flip it over"}`}
        className="relative block aspect-[3/2] w-full text-left transition-transform duration-[900ms] [transform-style:preserve-3d] [transition-timing-function:cubic-bezier(.3,1.2,.4,1)] group-hover:-translate-y-1"
        style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
      >
        {/* Message side */}
        <div className="absolute inset-0 grid grid-cols-[1.25fr_1fr] rounded-[4px] bg-[#fffdf8] p-4 shadow-[0_20px_40px_-24px_rgb(18_18_17/0.5),0_1px_2px_rgb(18_18_17/0.1)] [backface-visibility:hidden] sm:p-5">
          <div className="flex flex-col justify-between border-r border-ink/15 pr-4">
            <p className="font-hand text-[clamp(20px,2vw,25px)] leading-[1.05] text-ink">{card.message}</p>
            <p className="font-hand text-[20px] leading-none text-ink-soft">— {card.name}</p>
          </div>
          <div className="relative pl-4">
            <Stamp card={card} className="ml-auto aspect-[4/5] w-[46%]" />
            <Postmark city={card.city} date={date} />
            <div className="absolute inset-x-4 bottom-1 space-y-2.5">
              <p className="border-b border-ink/20 pb-0.5 font-hand text-[clamp(15px,1.5vw,19px)] leading-none truncate">Bhautik P.</p>
              <p className="border-b border-ink/20 pb-0.5 font-hand text-[clamp(15px,1.5vw,19px)] leading-none truncate">Ahmedabad, India</p>
            </div>
          </div>
        </div>

        {/* Picture side */}
        <div
          className="absolute inset-0 flex items-center gap-4 overflow-hidden rounded-[4px] p-5 shadow-[0_20px_40px_-24px_rgb(18_18_17/0.5)] [backface-visibility:hidden] [transform:rotateY(180deg)]"
          style={{ background: bg, color: fg, ["--card" as string]: bg }}
        >
          <Motif id={card.motif} className="h-[85%] shrink-0" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] opacity-80">Greetings from</p>
            <p className="display text-[clamp(28px,3.4vw,44px)]">{card.city || "somewhere nice"}</p>
          </div>
        </div>
      </button>
    </div>
  );
}
