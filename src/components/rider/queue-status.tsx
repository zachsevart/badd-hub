"use client";

interface QueueStatusProps {
  position: number;
  estimatedWaitMinutes: number;
  onCancel: () => Promise<void>;
}

export function QueueStatus({
  position,
  estimatedWaitMinutes,
  onCancel,
}: QueueStatusProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-amber-800/50 bg-amber-950/40 p-6">
        <p className="text-sm font-medium text-amber-300/80 uppercase tracking-wider">
          You&apos;re in line
        </p>

        <div className="mt-4 flex items-baseline gap-6">
          <div>
            <span className="text-5xl font-bold tabular-nums text-white font-mono">
              #{position}
            </span>
            <p className="mt-1 text-sm text-zinc-400">in queue</p>
          </div>
          <div className="border-l border-zinc-700 pl-6">
            <span className="text-5xl font-bold tabular-nums text-white font-mono">
              {estimatedWaitMinutes}
            </span>
            <p className="mt-1 text-sm text-zinc-400">min wait</p>
          </div>
        </div>
      </div>

      <button
        onClick={onCancel}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-4 text-base font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white active:bg-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:ring-offset-2 focus:ring-offset-zinc-950"
      >
        Cancel Ride
      </button>
    </div>
  );
}
