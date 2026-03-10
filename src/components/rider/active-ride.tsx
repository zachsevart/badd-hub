"use client";

import type { RideStatus } from "@/types";

interface ActiveRideProps {
  status: RideStatus;
  driverName?: string;
  pickupLocation: string;
  dropoffLocation: string;
}

const statusConfig: Record<
  string,
  { label: string; description: string; color: string; border: string; bg: string }
> = {
  ACCEPTED: {
    label: "Driver assigned",
    description: "Your driver is heading to pick you up",
    color: "text-blue-300",
    border: "border-blue-800/50",
    bg: "bg-blue-950/40",
  },
  IN_PROGRESS: {
    label: "On the way",
    description: "You're being driven to your destination",
    color: "text-emerald-300",
    border: "border-emerald-800/50",
    bg: "bg-emerald-950/40",
  },
};

export function ActiveRide({
  status,
  driverName,
  pickupLocation,
  dropoffLocation,
}: ActiveRideProps) {
  const config = statusConfig[status] ?? statusConfig.ACCEPTED;

  return (
    <div className={`rounded-lg border ${config.border} ${config.bg} p-6 space-y-5`}>
      <div>
        <p className={`text-sm font-medium uppercase tracking-wider ${config.color}`}>
          {config.label}
        </p>
        <p className="mt-1 text-sm text-zinc-400">{config.description}</p>
      </div>

      {driverName && (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-white">
            {driverName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-base font-medium text-white">{driverName}</p>
            <p className="text-sm text-zinc-400">Your driver</p>
          </div>
        </div>
      )}

      <div className="space-y-3 border-t border-zinc-800 pt-4">
        <div className="flex items-start gap-3">
          <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-blue-400 shrink-0" />
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Pickup</p>
            <p className="text-sm text-white">{pickupLocation}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-400 shrink-0" />
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider">Drop-off</p>
            <p className="text-sm text-white">{dropoffLocation}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
