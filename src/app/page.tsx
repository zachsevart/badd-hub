import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <main className="flex flex-col items-center gap-8 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-white">
          BADDHub
        </h1>
        <p className="max-w-md text-lg text-zinc-400">
          Brothers Against Drunk Driving — AEPi at KU
        </p>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-6 py-4 text-sm text-zinc-300">
          Thu / Fri / Sat &middot; 9 PM &ndash; 2 AM
        </div>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="rounded-md border border-zinc-700 bg-zinc-800 px-6 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white"
          >
            Sign Up
          </Link>
        </div>
      </main>
    </div>
  );
}
