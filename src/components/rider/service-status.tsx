"use client";

import { useEffect, useState } from "react";

function isServiceActive(): boolean {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 4=Thu, 5=Fri, 6=Sat
  const hour = now.getHours();

  // Thu (4), Fri (5), Sat (6): 9PM (21) to 2AM (2)
  // 2AM on Fri/Sat/Sun counts as the previous night's service
  const isServiceNight = day === 4 || day === 5 || day === 6;
  const isLateNight = day === 5 || day === 6 || day === 0; // early morning after service night

  if (isServiceNight && hour >= 21) return true;
  if (isLateNight && hour < 2) return true;

  return false;
}

function getNextServiceTime(): string {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();

  // Days until next Thursday (4), Friday (5), or Saturday (6) at 9PM
  const serviceDays = [4, 5, 6];
  let daysUntil = Infinity;

  for (const serviceDay of serviceDays) {
    let diff = serviceDay - day;
    if (diff < 0) diff += 7;
    if (diff === 0 && hour >= 21) continue; // Already past tonight's start
    if (diff === 0 && hour < 2) return "Tonight"; // Currently in late hours
    if (diff < daysUntil) daysUntil = diff;
  }

  if (daysUntil === 0) return "Tonight at 9 PM";
  if (daysUntil === 1) return "Tomorrow at 9 PM";

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const nextDay = (day + daysUntil) % 7;
  return `${dayNames[nextDay]} at 9 PM`;
}

export function ServiceStatus() {
  const [active, setActive] = useState(false);
  const [nextService, setNextService] = useState("");

  useEffect(() => {
    function update() {
      setActive(isServiceActive());
      setNextService(getNextServiceTime());
    }
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  if (active) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-emerald-950/60 border border-emerald-800/50 px-4 py-3">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
        </span>
        <span className="text-sm font-medium text-emerald-300">
          BADD is active now
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-3">
      <span className="relative flex h-3 w-3">
        <span className="relative inline-flex h-3 w-3 rounded-full bg-zinc-600" />
      </span>
      <span className="text-sm text-zinc-400">
        BADD is offline &middot; Next: {nextService}
      </span>
    </div>
  );
}
