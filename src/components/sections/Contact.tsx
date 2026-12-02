"use client";

import { useState } from "react";
import Clock from "@/components/ui/Clock";
import { CopyText } from "@/components/audience/RichText";

const EMAIL = "bhautik1980@gmail.com";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  return (
    <section id="contact" className="px-5 pb-8 pt-28 sm:px-8 sm:pt-40">
      <div className="mb-12 flex items-baseline justify-between border-b border-line pb-4 text-[13px] text-ink-soft">
        <span>Contact</span>
        <span>
          Ahmedabad, <Clock /> IST
        </span>
      </div>

      <p className="display max-w-5xl text-[clamp(2.75rem,9vw,8.5rem)]">
        <CopyText field="contact" />
      </p>

      <div className="mt-14 flex flex-wrap items-center gap-3">
        <button
          onClick={copy}
          className="group relative overflow-hidden rounded-full bg-ink px-6 py-4 text-[15px] text-paper transition-transform active:scale-[0.97]"
        >
          <span className={`block transition-transform duration-300 ${copied ? "-translate-y-[150%]" : ""}`}>
            {EMAIL}
          </span>
          <span
            className={`absolute inset-0 flex items-center justify-center transition-transform duration-300 ${
              copied ? "" : "translate-y-[150%]"
            }`}
          >
            Copied. Talk soon.
          </span>
        </button>
        <a
          href="https://www.linkedin.com/in/bhautik-prajapati"
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-line px-6 py-4 text-[15px] transition-colors hover:border-ink"
        >
          LinkedIn ↗
        </a>
        <a
          href="https://github.com/Unobhautik"
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-line px-6 py-4 text-[15px] transition-colors hover:border-ink"
        >
          GitHub ↗
        </a>
        <a
          href="/Bhautik_Prajapati_AI_Engineer_Resume.pdf"
          download
          className="rounded-full border border-line px-6 py-4 text-[15px] transition-colors hover:border-ink"
        >
          Resume ↓
        </a>
      </div>

      <footer className="mt-32 flex flex-col justify-between gap-2 border-t border-line pt-5 text-[13px] text-ink-soft sm:flex-row">
        <span>© 2026 Bhautik Prajapati</span>
        <span>Set in Fraunces &amp; Schibsted Grotesk</span>
      </footer>
    </section>
  );
}
