"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** Live local time in Ahmedabad, with a blinking colon. */
export default function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!now) return <span className="tabular-nums">--:--</span>;
  const [h, m] = fmt.format(now).split(":");
  return (
    <span className="tabular-nums">
      {h}
      <span className={now.getSeconds() % 2 ? "opacity-30" : ""}>:</span>
      {m}
    </span>
  );
}
