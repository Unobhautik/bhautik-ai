"use client";

import { useEffect, useRef, useState } from "react";
import { PRESETS, type PresetId } from "@/content/copy";
import { useAudience } from "./AudienceProvider";

const ORDER: PresetId[] = ["everyone", "mom", "recruiter", "founder", "engineer"];
const STOPS = ORDER.length + 1; // + "someone else"
const START = -120;
const STEP = 240 / (STOPS - 1);
const angleOf = (i: number) => START + i * STEP;

/** `customEnabled` is decided on the server: true only when a free AI key is configured. */
export default function Dial({ customEnabled }: { customEnabled: boolean }) {
  const { audience, customLabel, status, error, choosePreset, chooseCustom } = useAudience();
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [hint, setHint] = useState(true);
  const [draft, setDraft] = useState("");
  const knob = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef({ active: false, moved: false });

  const index = typing || audience === "custom" ? STOPS - 1 : ORDER.indexOf(audience);
  const label =
    typing && audience !== "custom"
      ? "Someone else"
      : audience === "custom"
        ? customLabel
        : PRESETS[audience].label;

  function select(i: number) {
    setHint(false);
    const next = Math.max(0, Math.min(STOPS - 1, i));
    if (next < ORDER.length) {
      setTyping(false);
      if (ORDER[next] !== audience) choosePreset(ORDER[next]);
    } else {
      setTyping(true);
      setOpen(true);
    }
  }

  useEffect(() => {
    if (typing && open) input.current?.focus();
  }, [typing, open]);

  // Close on outside click / Escape
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  /* ── Turning the knob ──────────────────────────────────────── */
  function stopFromPointer(e: React.PointerEvent) {
    const r = knob.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0° = straight up
    const clamped = Math.max(START, Math.min(-START, deg));
    return Math.round((clamped - START) / STEP);
  }

  function onPointerDown(e: React.PointerEvent) {
    drag.current = { active: true, moved: false };
    (e.target as Element).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.current.active) return;
    const s = stopFromPointer(e);
    if (s !== index) {
      drag.current.moved = true;
      select(s);
    }
  }
  function onPointerUp() {
    if (!drag.current.moved) {
      // A plain click steps forward, wrapping around
      select((index + 1) % STOPS);
    }
    drag.current.active = false;
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") select(index + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") select(index - 1);
    else if (e.key === "Enter" || e.key === " ") setOpen((o) => !o);
    else return;
    e.preventDefault();
  }

  // Scroll wheel turns the knob (non-passive so the page doesn't scroll too)
  const selectRef = useRef(select);
  const indexRef = useRef(index);
  useEffect(() => {
    selectRef.current = select;
    indexRef.current = index;
  });
  useEffect(() => {
    const el = knob.current;
    if (!el) return;
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now - last < 220 || Math.abs(e.deltaY) < 2) return;
      last = now;
      selectRef.current(indexRef.current + (e.deltaY > 0 ? 1 : -1));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (customEnabled && draft.trim()) chooseCustom(draft);
  }

  const loading = status === "loading";

  return (
    <div ref={root} className="fixed bottom-4 right-4 pointer-events-none z-50 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      {/* Panel */}
      <div
        className={`w-[min(18rem,calc(100vw-2rem))] origin-bottom-right rounded-2xl border border-line bg-paper/95 p-2 shadow-[0_24px_60px_-24px_rgb(18_18_17/0.35)] backdrop-blur-md transition-[opacity,transform] duration-300 ${
          open ? "pointer-events-auto scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        <p className="px-3 pb-1 pt-2 text-[12px] text-ink-soft">Read this site as</p>
        <ul role="radiogroup" aria-label="Read this site as">
          {ORDER.map((id, i) => (
            <li key={id}>
              <button
                role="radio"
                aria-checked={!typing && audience === id}
                onClick={() => select(i)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[15px] transition-colors hover:bg-ink/[0.04]"
              >
                <span className={!typing && audience === id ? "text-ink" : "text-ink-soft"}>
                  {PRESETS[id].label}
                </span>
                {!typing && audience === id && <span className="size-1.5 rounded-full bg-signal" />}
              </button>
            </li>
          ))}
          <li>
            <button
              role="radio"
              aria-checked={typing || audience === "custom"}
              onClick={() => select(STOPS - 1)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[15px] transition-colors hover:bg-ink/[0.04]"
            >
              <span className={typing || audience === "custom" ? "text-ink" : "text-ink-soft"}>
                Someone else…
              </span>
              {(typing || audience === "custom") && <span className="size-1.5 rounded-full bg-signal" />}
            </button>
          </li>
        </ul>

        {(typing || audience === "custom") && (
          <form onSubmit={submit} className="mt-1 border-t border-line px-1 pt-2">
            <label className="flex items-center gap-2 rounded-xl bg-ink/[0.04] px-3 py-2">
              <span className="font-serif italic text-ink-soft">I&apos;m</span>
              <input
                ref={input}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={80}
                placeholder="a CTO at a fintech"
                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-soft/50"
              />
              <button
                type="submit"
                disabled={!customEnabled || loading || !draft.trim()}
                aria-label="Rewrite the site"
                className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-paper transition-opacity disabled:opacity-30"
              >
                →
              </button>
            </label>
            <p className="min-h-[1.5rem] px-2 pt-2 text-[12px] leading-snug text-ink-soft" aria-live="polite">
              {!customEnabled
                ? "Custom readers switch on soon. Try a preset for now."
                : loading
                ? "Rewriting every line for you…"
                : error
                  ? error
                  : "Same facts, written for you. Takes a few seconds."}
            </p>
          </form>
        )}
      </div>

      {/* The dial */}
      <div className="pointer-events-auto relative flex items-center gap-3 rounded-full border border-line bg-paper/90 py-2 pl-4 pr-2 shadow-[0_12px_30px_-14px_rgb(18_18_17/0.35)] backdrop-blur-md">
        {hint && !open && (
          <span
            aria-hidden
            className="pointer-events-none absolute -top-9 right-6 flex items-end gap-1 font-serif text-[17px] italic text-ink-soft"
          >
            turn me
            <svg width="26" height="22" viewBox="0 0 26 22" fill="none" className="mb-[-6px]">
              <path d="M2 3 C 12 2, 20 6, 21 17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M16.5 13.5 L 21 18 L 24 12.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}

        <button
          onClick={() => {
            setHint(false);
            setOpen((o) => !o);
          }}
          className="text-right leading-tight"
          aria-expanded={open}
        >
          <span className="block text-[11px] text-ink-soft">Reading as</span>
          <span className="block max-w-[11rem] truncate font-serif text-[17px] italic">{label}</span>
        </button>

        <div
          ref={knob}
          role="slider"
          tabIndex={0}
          aria-label="Choose who this site is written for"
          aria-valuemin={0}
          aria-valuemax={STOPS - 1}
          aria-valuenow={index}
          aria-valuetext={label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onKeyDown={onKeyDown}
          data-lenis-prevent
          className="relative size-14 shrink-0 cursor-grab touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ink/30 active:cursor-grabbing"
        >
          {/* Tick marks */}
          {Array.from({ length: STOPS }).map((_, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 h-[5px] w-px -translate-x-1/2 -translate-y-1/2"
              style={{ transform: `translate(-50%, -50%) rotate(${angleOf(i)}deg) translateY(-25px)` }}
            >
              <span className={`block h-full w-full ${i === index ? "bg-signal" : "bg-ink/25"}`} />
            </span>
          ))}
          {/* Knob body */}
          <div className="absolute inset-[7px] rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#ebe9e3_70%)] shadow-[inset_0_1px_1px_#fff,inset_0_-2px_4px_rgb(18_18_17/0.08),0_4px_10px_-3px_rgb(18_18_17/0.35)]">
            <div
              className={`absolute inset-0 transition-transform duration-500 [transition-timing-function:cubic-bezier(0.3,1.5,0.5,1)] ${
                loading ? "animate-[spin_1.2s_linear_infinite]" : ""
              }`}
              style={loading ? undefined : { transform: `rotate(${angleOf(index)}deg)` }}
            >
              <span className="absolute left-1/2 top-[4px] h-[9px] w-[2px] -translate-x-1/2 rounded-full bg-ink" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
