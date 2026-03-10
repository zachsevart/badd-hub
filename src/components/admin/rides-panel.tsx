"use client";

import { useState, useEffect } from "react";

interface RideData {
  id: string;
  status: string;
  pickupLocation: string;
  dropoffLocation: string;
  requestedAt: string;
  rider: { name: string; phone: string };
  driverSession: { driver: { name: string } } | null;
}

const statusColors: Record<string, string> = {
  REQUESTED: "text-amber-400",
  ACCEPTED: "text-blue-400",
  IN_PROGRESS: "text-emerald-400",
};

export function RidesPanel() {
  const [rides, setRides] = useState<RideData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRides();
    const interval = setInterval(fetchRides, 10_000);
    return () => clearInterval(interval);
  }, []);

  async function fetchRides() {
    try {
      const res = await fetch("/api/admin/rides");
      if (res.ok) {
        const data = await res.json();
        setRides(data.rides);
      }
    } catch {
      setError("Failed to load rides");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id: string) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/rides/${id}/cancel`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error);
        return;
      }
      fetchRides();
    } catch {
      setError("Failed to cancel ride");
    }
  }

  if (loading) {
    return <div className="text-center text-zinc-500 py-8">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="text-sm text-zinc-400">
        {rides.length} active {rides.length === 1 ? "ride" : "rides"}
      </div>

      {rides.length === 0 && (
        <p className="text-center text-sm text-zinc-500 py-4">
          No active rides
        </p>
      )}

      <div className="space-y-2">
        {rides.map((ride) => (
          <div
            key={ride.id}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-white">
                  {ride.rider.name}
                </span>
                <span
                  className={`ml-2 text-xs font-medium ${statusColors[ride.status] ?? "text-zinc-400"}`}
                >
                  {ride.status}
                </span>
              </div>
              {ride.status !== "COMPLETED" && ride.status !== "CANCELLED" && (
                <button
                  onClick={() => handleCancel(ride.id)}
                  className="rounded-md bg-red-900/50 border border-red-800 px-3 py-1 text-xs font-medium text-red-400 hover:bg-red-900"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="text-xs text-zinc-500 space-y-1">
              <p>
                <span className="text-zinc-400">From:</span>{" "}
                {ride.pickupLocation}
              </p>
              <p>
                <span className="text-zinc-400">To:</span>{" "}
                {ride.dropoffLocation}
              </p>
              {ride.driverSession && (
                <p>
                  <span className="text-zinc-400">Driver:</span>{" "}
                  {ride.driverSession.driver.name}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
