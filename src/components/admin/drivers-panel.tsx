"use client";

import { useState, useEffect } from "react";

interface DriverSession {
  id: string;
  startedAt: string;
  driver: { name: string; phone: string };
  rides: { id: string; status: string }[];
}

export function DriversPanel() {
  const [sessions, setSessions] = useState<DriverSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrivers();
    const interval = setInterval(fetchDrivers, 10_000);
    return () => clearInterval(interval);
  }, []);

  async function fetchDrivers() {
    try {
      const res = await fetch("/api/admin/drivers");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions);
      }
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center text-zinc-500 py-8">Loading...</div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8 text-center">
        <p className="text-zinc-400">No drivers online</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {sessions.map((session) => {
        const activeRide = session.rides[0];
        const startTime = new Date(session.startedAt).toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        });

        return (
          <div
            key={session.id}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <span className="text-sm font-medium text-white">
                  {session.driver.name}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">
                Online since {startTime}
              </p>
            </div>
            <div className="text-right">
              {activeRide ? (
                <span className="text-xs text-blue-400">
                  {activeRide.status === "IN_PROGRESS"
                    ? "Driving"
                    : "En route to pickup"}
                </span>
              ) : (
                <span className="text-xs text-zinc-500">Waiting</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
