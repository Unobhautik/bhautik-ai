"use client";

import { useEffect, useState } from "react";
import type { Postcard as Card } from "@/lib/postcard-design";
import Postcard from "./Postcard";

export default function PostcardWall({ aiOn: aiKey }: { aiOn: boolean }) {
  const [full, setFull] = useState(false);
  const aiOn = aiKey && !full;
  const [cards, setCards] = useState<Card[] | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [shown, setShown] = useState(8);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/postcards")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setCards(d.cards ?? []);
        if (d.open === false) setFull(true);
      })
      .catch(() => alive && setCards([]));
    return () => {
      alive = false;
    };
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || sending || !aiOn) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/postcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, name, city }),
      });
      const d = await res.json();
      if (d.closed) setFull(true);
      if (!res.ok || !d.card) throw new Error(d.error ?? "Something went wrong.");
      setCards((c) => [d.card, ...(c ?? [])]);
      setFresh(d.card.id);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {/* Blank postcard = the form */}
      <form onSubmit={send} className="relative" style={{ transform: "rotate(-1deg)" }}>
        <div className="grid aspect-[3/2] w-full grid-cols-[1.25fr_1fr] rounded-[4px] border border-dashed border-ink/25 bg-[#fffdf8] p-4 shadow-[0_20px_40px_-28px_rgb(18_18_17/0.5)] sm:p-5">
          <div className="flex flex-col border-r border-ink/15 pr-4">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={140}
              disabled={!aiOn}
              placeholder="Write something nice. Or honest."
              aria-label="Your message"
              className="h-full w-full resize-none bg-transparent font-hand text-[clamp(20px,2vw,25px)] leading-[1.05] outline-none placeholder:text-ink-soft/50"
            />
            <p className="text-right text-[11px] tabular-nums text-ink-soft/70">{message.length}/140</p>
          </div>
          <div className="relative flex flex-col pl-4">
            <div className="ml-auto grid aspect-[4/5] w-[46%] place-items-center rounded-[2px] border-2 border-dashed border-ink/20 p-1 text-center text-[9px] leading-tight text-ink-soft">
              {sending ? "licking the stamp…" : "AI designs your stamp"}
            </div>
            <div className="mt-auto space-y-2.5">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={30}
                disabled={!aiOn}
                placeholder="Your name"
                aria-label="Your name"
                className="w-full border-b border-ink/20 bg-transparent pb-0.5 font-hand text-[19px] leading-none outline-none placeholder:text-ink-soft/50"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                maxLength={30}
                disabled={!aiOn}
                placeholder="Your city"
                aria-label="Your city"
                className="w-full border-b border-ink/20 bg-transparent pb-0.5 font-hand text-[19px] leading-none outline-none placeholder:text-ink-soft/50"
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-[13px] leading-snug text-ink-soft" aria-live="polite">
            {error ??
              (full
                ? "The wall is full for today. Come back tomorrow?"
                : aiOn
                  ? "Pinned for everyone to see."
                  : "The post office opens once an AI key is set.")}
          </p>
          <button
            type="submit"
            disabled={!aiOn || sending || !message.trim()}
            className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-[14px] text-paper transition-opacity disabled:opacity-30"
          >
            {sending ? "Posting…" : "Post it →"}
          </button>
        </div>
      </form>

      {cards === null
        ? Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="aspect-[3/2] animate-pulse rounded-[4px] bg-ink/[0.04]" />
          ))
        : cards.slice(0, shown).map((c) => <Postcard key={c.id} card={c} fresh={c.id === fresh} />)}

      {cards && cards.length > shown && (
        <div className="flex items-center justify-center sm:col-span-2 lg:col-span-3">
          <button
            onClick={() => setShown((n) => n + 9)}
            className="rounded-full border border-line px-5 py-2.5 text-[14px] transition-colors hover:border-ink/40"
          >
            More postcards ({cards.length - shown})
          </button>
        </div>
      )}
    </div>
  );
}
