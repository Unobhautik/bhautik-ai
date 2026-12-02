"use client";

import { useEffect, useRef, useState } from "react";

/** Wraps a phrase and draws a loose, hand-made underline when it scrolls into view. */
export default function Scribble({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.8 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      {children}
      <svg
        aria-hidden
        data-on={on}
        className="scribble pointer-events-none absolute -bottom-[0.12em] left-[-2%] h-[0.32em] w-[104%] overflow-visible"
        viewBox="0 0 300 20"
        preserveAspectRatio="none"
      >
        <path
          pathLength={1}
          d="M3 13 C 50 6, 110 4, 160 9 S 250 15, 297 6 M 40 16 C 100 12, 190 11, 270 14"
          fill="none"
          stroke="var(--signal)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
