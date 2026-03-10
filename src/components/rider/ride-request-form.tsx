"use client";

import { useState } from "react";

interface RideRequestFormProps {
  onSubmit: (pickup: string, dropoff: string) => Promise<void>;
  disabled?: boolean;
}

export function RideRequestForm({ onSubmit, disabled }: RideRequestFormProps) {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pickup.trim() || !dropoff.trim()) return;

    setError(null);
    setLoading(true);
    try {
      await onSubmit(pickup.trim(), dropoff.trim());
    } catch {
      setError("Failed to request ride. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="pickup" className="block text-sm font-medium text-zinc-400 mb-1.5">
          Pickup
        </label>
        <input
          id="pickup"
          type="text"
          required
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
          placeholder="Where are you?"
          disabled={disabled || loading}
          className="block w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3.5 text-base text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />
      </div>

      <div>
        <label htmlFor="dropoff" className="block text-sm font-medium text-zinc-400 mb-1.5">
          Drop-off
        </label>
        <input
          id="dropoff"
          type="text"
          required
          value={dropoff}
          onChange={(e) => setDropoff(e.target.value)}
          placeholder="Where are you going?"
          disabled={disabled || loading}
          className="block w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3.5 text-base text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={disabled || loading || !pickup.trim() || !dropoff.trim()}
        className="w-full rounded-lg bg-blue-600 px-4 py-4 text-base font-semibold text-white hover:bg-blue-500 active:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? "Requesting..." : "Request a Ride"}
      </button>
    </form>
  );
}
