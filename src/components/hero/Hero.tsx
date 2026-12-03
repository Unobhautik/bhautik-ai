"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useAudience } from "@/components/audience/AudienceProvider";
import { CopyText } from "@/components/audience/RichText";

const GlassScene = dynamic(() => import("./GlassScene"), { ssr: false });

export default function Hero() {
  const [ready, setReady] = useState(false);
  const { copy, version } = useAudience();
  const [l1, l2, l3] = copy.hero;
  // Pause the 3D render loop while the hero is off-screen so scrolling stays smooth.
  const section = useRef<HTMLElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={section} className="relative h-svh min-h-[560px] w-full overflow-hidden">
      <h1 className="sr-only">Bhautik Prajapati, AI engineer. I build AI that people actually use.</h1>

      {/* Server-rendered headline shown until the 3D one is ready */}
      <div
        aria-hidden
        className={`display pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-[clamp(3.25rem,13vw,10.5rem)] transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <span>{l1}</span>
        <span>{l2}</span>
        <span>
          <em>{l3}</em>
        </span>
      </div>

      <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        <GlassScene lines={copy.hero} version={version} active={onScreen} onReady={() => setReady(true)} />
      </div>

      {/* Touch screens: no cursor, so say how to play with it */}
      <p className="pointer-events-none absolute inset-x-0 bottom-28 text-center text-[13px] text-ink-soft [@media(hover:hover)]:hidden">
        Drag the glass. <span className="text-ink">Tap it.</span>
      </p>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-6 text-[13px] leading-snug text-ink-soft sm:px-8">
        <p className="max-w-[16rem]">
          <CopyText field="heroNote" />
        </p>
        <p className="hidden text-center sm:[@media(hover:hover)]:block">
          Move the glass around. <span className="text-ink">Click it.</span>
        </p>
        <span className="w-24" aria-hidden />
      </div>
    </section>
  );
}
