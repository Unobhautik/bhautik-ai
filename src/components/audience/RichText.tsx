"use client";

import { Fragment } from "react";
import Scribble from "@/components/ui/Scribble";
import { useAudience } from "./AudienceProvider";

/**
 * Renders copy with the site's tiny markup (*italic*, ~underline~).
 * When the dial changes, words fade back in one after another.
 */
export function RichText({ text }: { text: string }) {
  const { version } = useAudience();
  const animate = version > 0;
  let i = 0;

  const words = (chunk: string) =>
    chunk.split(/(\s+)/).map((w, k) => {
      if (!w) return null;
      if (/^\s+$/.test(w)) return <Fragment key={k}>{w}</Fragment>;
      const n = i++;
      return animate ? (
        <span key={k} className="word" style={{ "--i": n } as React.CSSProperties}>
          {w}
        </span>
      ) : (
        <Fragment key={k}>{w}</Fragment>
      );
    });

  const parts = text.split(/(\*[^*]+\*|~[^~]+~)/g);

  return (
    <Fragment key={version}>
      {parts.map((p, k) => {
        if (p.startsWith("*") && p.endsWith("*") && p.length > 2)
          return <em key={k}>{words(p.slice(1, -1))}</em>;
        if (p.startsWith("~") && p.endsWith("~") && p.length > 2)
          return <Scribble key={k}>{words(p.slice(1, -1))}</Scribble>;
        return <Fragment key={k}>{words(p)}</Fragment>;
      })}
    </Fragment>
  );
}

/** Convenience: render a top-level copy field by key. */
export function CopyText({ field }: { field: "heroNote" | "about" | "contact" }) {
  const { copy } = useAudience();
  return <RichText text={copy[field]} />;
}
