"use client";

import { useState, useCallback, useEffect } from "react";
import { ServiceStatus } from "./service-status";
import { RideRequestForm } from "./ride-request-form";
import { QueueStatus } from "./queue-status";
import { ActiveRide } from "./active-ride";
import type { RideStatus } from "@/types";

interface RideState {
  status: RideStatus;
  id: string;
  pickupLocation: string;
  dropoffLocation: string;
  queuePosition?: number;
  estimatedWaitMinutes?: number;
  driverName?: string;
}

export function RiderDashboardClient({ brotherId }: { brotherId: string }) {
  const [ride, setRide] = useState<RideState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load any existing active ride on mount
  useEffect(() => {
    async function loadActiveRide() {
      try {
        const res = await fetch("/api/rides");
        if (res.ok) {
          const data = await res.json();
          if (data.ride) {
            setRide(data.ride);
          }
        }
      } catch {
        // Fail silently — user can still request a new ride
      } finally {
        setLoading(false);
      }
    }
    loadActiveRide();
  }, []);

  const handleRequestRide = useCallback(
    async (pickup: string, dropoff: string) => {
      setError(null);
      const res = await fetch("/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brotherId,
          pickupLocation: pickup,
          dropoffLocation: dropoff,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to request ride");
      }

      const data = await res.json();
      setRide({
        id: data.id,
        status: "REQUESTED",
        pickupLocation: pickup,
        dropoffLocation: dropoff,
        queuePosition: data.queuePosition ?? 1,
        estimatedWaitMinutes: data.estimatedWaitMinutes ?? 10,
      });
    },
    [brotherId]
  );

  const handleCancelRide = useCallback(async () => {
    if (!ride) return;
    setError(null);

    try {
      const res = await fetch(`/api/rides/${ride.id}/cancel`, {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to cancel ride");
        return;
      }

      setRide(null);
    } catch {
      setError("Failed to cancel ride. Try again.");
    }
  }, [ride]);

  return (
    <div className="space-y-6">
      <ServiceStatus />

      {error && (
        <div className="rounded-lg bg-red-900/50 border border-red-800 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 text-center text-zinc-500">
          Loading...
        </div>
      )}

      {!loading && !ride && <RideRequestForm onSubmit={handleRequestRide} />}

      {ride?.status === "REQUESTED" && (
        <QueueStatus
          position={ride.queuePosition ?? 1}
          estimatedWaitMinutes={ride.estimatedWaitMinutes ?? 10}
          onCancel={handleCancelRide}
        />
      )}

      {(ride?.status === "ACCEPTED" || ride?.status === "IN_PROGRESS") && (
        <ActiveRide
          status={ride.status}
          driverName={ride.driverName}
          pickupLocation={ride.pickupLocation}
          dropoffLocation={ride.dropoffLocation}
        />
      )}
    </div>
  );
}
