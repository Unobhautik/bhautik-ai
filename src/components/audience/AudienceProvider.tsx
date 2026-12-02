"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { DEFAULT_COPY, PRESETS, type PresetId, type SiteCopy } from "@/content/copy";

type Status = "idle" | "loading" | "error";

type Ctx = {
  copy: SiteCopy;
  /** Preset id, or "custom" when the visitor typed their own reader. */
  audience: PresetId | "custom";
  customLabel: string;
  /** Bumps on every change so text can replay its entrance. */
  version: number;
  status: Status;
  error: string | null;
  choosePreset: (id: PresetId) => void;
  chooseCustom: (who: string) => Promise<void>;
};

const AudienceContext = createContext<Ctx | null>(null);

export function useAudience() {
  const ctx = useContext(AudienceContext);
  if (!ctx) throw new Error("useAudience must be used inside <AudienceProvider>");
  return ctx;
}

export default function AudienceProvider({ children }: { children: React.ReactNode }) {
  const [copy, setCopy] = useState<SiteCopy>(DEFAULT_COPY);
  const [audience, setAudience] = useState<PresetId | "custom">("everyone");
  const [customLabel, setCustomLabel] = useState("");
  const [version, setVersion] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const cache = useRef(new Map<string, SiteCopy>());
  const request = useRef(0);

  const choosePreset = useCallback((id: PresetId) => {
    request.current++; // cancel any custom rewrite in flight
    setAudience(id);
    setCopy(PRESETS[id].copy);
    setStatus("idle");
    setError(null);
    setVersion((v) => v + 1);
  }, []);

  const chooseCustom = useCallback(async (who: string) => {
    const label = who.trim().slice(0, 80);
    if (!label) return;
    const key = label.toLowerCase();
    const id = ++request.current;
    setCustomLabel(label);
    setError(null);

    const hit = cache.current.get(key);
    if (hit) {
      setAudience("custom");
      setCopy(hit);
      setStatus("idle");
      setVersion((v) => v + 1);
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: label }),
      });
      const data = (await res.json()) as { copy?: SiteCopy; error?: string };
      if (id !== request.current) return;
      if (!res.ok || !data.copy) throw new Error(data.error ?? "Something went wrong.");
      cache.current.set(key, data.copy);
      setAudience("custom");
      setCopy(data.copy);
      setStatus("idle");
      setVersion((v) => v + 1);
    } catch (e) {
      if (id !== request.current) return;
      setStatus("error");
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }, []);

  return (
    <AudienceContext.Provider
      value={{ copy, audience, customLabel, version, status, error, choosePreset, chooseCustom }}
    >
      {children}
    </AudienceContext.Provider>
  );
}
