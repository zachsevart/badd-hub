"use client";

import { useState, useEffect, useCallback } from "react";

interface RideData {
  id: string;
  status: string;
  pickupLocation: string;
  dropoffLocation: string;
  requestedAt: string;
  rider: { name: string; phone: string };
}

export function DriverDashboardClient() {
  const [online, setOnline] = useState(false);
  const [ride, setRide] = useState<RideData | null>(null);
  const [queueCount, setQueueCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check session status on mount
  useEffect(() => {
    async function loadState() {
      try {
        const sessionRes = await fetch("/api/driver/session");
        if (sessionRes.ok) {
          const data = await sessionRes.json();
          if (data.session) {
            setOnline(true);
          }
        }
      } catch {
        // Fail silently
      } finally {
        setLoading(false);
      }
    }
    loadState();
  }, []);

  // Poll for next ride when online
  useEffect(() => {
    if (!online) return;

    async function fetchNextRide() {
      try {
        const res = await fetch("/api/driver/next-ride");
        if (res.ok) {
          const data = await res.json();
          setRide(data.ride ?? null);
          setQueueCount(data.queueCount ?? 0);
        }
      } catch {
        // Fail silently
      }
    }

    fetchNextRide();
    const interval = setInterval(fetchNextRide, 5000);
    return () => clearInterval(interval);
  }, [online]);

  const toggleOnline = useCallback(async () => {
    setError(null);
    setActionLoading(true);
    try {
      if (online) {
        const res = await fetch("/api/driver/session", { method: "DELETE" });
        if (res.ok) {
          setOnline(false);
          setRide(null);
          setQueueCount(0);
        }
      } else {
        const res = await fetch("/api/driver/session", { method: "POST" });
        if (res.ok) {
          setOnline(true);
        }
      }
    } catch {
      setError("Failed to update status. Try again.");
    } finally {
      setActionLoading(false);
    }
  }, [online]);

  const handleAction = useCallback(
    async (action: "accept" | "pickup" | "complete") => {
      if (!ride) return;
      setError(null);
      setActionLoading(true);
      try {
        const res = await fetch(`/api/driver/rides/${ride.id}/${action}`, {
          method: "POST",
        });
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "Action failed");
          return;
        }

        if (action === "complete") {
          // Fetch next ride
          setRide(null);
          const nextRes = await fetch("/api/driver/next-ride");
          if (nextRes.ok) {
            const data = await nextRes.json();
            setRide(data.ride ?? null);
            setQueueCount(data.queueCount ?? 0);
          }
        } else {
          // Refresh current ride
          const nextRes = await fetch("/api/driver/next-ride");
          if (nextRes.ok) {
            const data = await nextRes.json();
            setRide(data.ride ?? null);
            setQueueCount(data.queueCount ?? 0);
          }
        }
      } catch {
        setError("Action failed. Try again.");
      } finally {
        setActionLoading(false);
      }
    },
    [ride]
  );

  if (loading) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 text-center text-zinc-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Online/Offline toggle */}
      <button
        onClick={toggleOnline}
        disabled={actionLoading}
        className={`w-full rounded-lg px-4 py-4 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:opacity-50 ${
          online
            ? "bg-emerald-600 text-white hover:bg-emerald-500 active:bg-emerald-700 focus:ring-emerald-500"
            : "bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-zinc-700 hover:text-white active:bg-zinc-600 focus:ring-zinc-500"
        }`}
      >
        {actionLoading
          ? "Updating..."
          : online
            ? "Online — Tap to Go Offline"
            : "Go Online"}
      </button>

      {error && (
        <div className="rounded-lg bg-red-900/50 border border-red-800 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {online && !ride && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8 text-center">
          <p className="text-lg font-medium text-zinc-400">No rides in queue</p>
          <p className="mt-2 text-sm text-zinc-500">
            Waiting for ride requests...
          </p>
        </div>
      )}

      {online && queueCount > 0 && (
        <div className="flex items-center gap-2 rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-3">
          <span className="text-2xl font-bold tabular-nums text-white font-mono">
            {queueCount}
          </span>
          <span className="text-sm text-zinc-400">
            {queueCount === 1 ? "ride" : "rides"} in queue
          </span>
        </div>
      )}

      {online && ride && (
        <RideCard
          ride={ride}
          onAction={handleAction}
          actionLoading={actionLoading}
        />
      )}
    </div>
  );
}

function RideCard({
  ride,
  onAction,
  actionLoading,
}: {
  ride: RideData;
  onAction: (action: "accept" | "pickup" | "complete") => void;
  actionLoading: boolean;
}) {
  const statusConfig: Record<
    string,
    { label: string; action: string; actionKey: "accept" | "pickup" | "complete"; color: string; border: string; bg: string }
  > = {
    REQUESTED: {
      label: "New Request",
      action: "Accept Ride",
      actionKey: "accept",
      color: "text-amber-300",
      border: "border-amber-800/50",
      bg: "bg-amber-950/40",
    },
    ACCEPTED: {
      label: "Heading to pickup",
      action: "Mark Picked Up",
      actionKey: "pickup",
      color: "text-blue-300",
      border: "border-blue-800/50",
      bg: "bg-blue-950/40",
    },
    IN_PROGRESS: {
      label: "Driving to drop-off",
      action: "Complete Ride",
      actionKey: "complete",
      color: "text-emerald-300",
      border: "border-emerald-800/50",
      bg: "bg-emerald-950/40",
    },
  };

  const config = statusConfig[ride.status] ?? statusConfig.REQUESTED;

  return (
    <div className={`rounded-lg border ${config.border} ${config.bg} p-5 space-y-5`}>
      <p className={`text-sm font-medium uppercase tracking-wider ${config.color}`}>
        {config.label}
      </p>

      {/* Rider info */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-semibold text-white">{ride.rider.name}</p>
          <a
            href={`tel:${ride.rider.phone}`}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            {ride.rider.phone}
          </a>
        </div>
      </div>

      {/* Route */}
      <div className="space-y-3 border-t border-zinc-800 pt-4">
        <div className="flex items-start gap-3">
          <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-blue-400 shrink-0" />
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Pickup</p>
            <p className="text-sm text-white">{ride.pickupLocation}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-400 shrink-0" />
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Drop-off</p>
            <p className="text-sm text-white">{ride.dropoffLocation}</p>
          </div>
        </div>
      </div>

      {/* Action button */}
      <button
        onClick={() => onAction(config.actionKey)}
        disabled={actionLoading}
        className="w-full rounded-lg bg-blue-600 px-4 py-4 text-base font-semibold text-white hover:bg-blue-500 active:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:opacity-50"
      >
        {actionLoading ? "Processing..." : config.action}
      </button>
    </div>
  );
}
