"use client";

import { useState, useEffect } from "react";

interface InviteCode {
  id: string;
  code: string;
  active: boolean;
  createdAt: string;
}

export function InviteCodesPanel() {
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [newCode, setNewCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCodes();
  }, []);

  async function fetchCodes() {
    try {
      const res = await fetch("/api/admin/invite-codes");
      if (res.ok) {
        const data = await res.json();
        setCodes(data.codes);
      }
    } catch {
      setError("Failed to load invite codes");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newCode.trim()) return;
    setError(null);

    try {
      const res = await fetch("/api/admin/invite-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: newCode }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error);
        return;
      }

      setNewCode("");
      fetchCodes();
    } catch {
      setError("Failed to create code");
    }
  }

  async function handleToggle(id: string, active: boolean) {
    try {
      await fetch(`/api/admin/invite-codes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      fetchCodes();
    } catch {
      setError("Failed to update code");
    }
  }

  if (loading) {
    return <div className="text-center text-zinc-500 py-8">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {/* Create new code */}
      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          type="text"
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          placeholder="New invite code"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-base text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-500 active:bg-blue-700"
        >
          Create
        </button>
      </form>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {/* Code list */}
      <div className="space-y-2">
        {codes.map((code) => (
          <div
            key={code.id}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3"
          >
            <div>
              <span className="font-mono text-sm text-white">{code.code}</span>
              <span
                className={`ml-3 text-xs ${
                  code.active ? "text-emerald-400" : "text-zinc-500"
                }`}
              >
                {code.active ? "Active" : "Inactive"}
              </span>
            </div>
            <button
              onClick={() => handleToggle(code.id, code.active)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                code.active
                  ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  : "bg-emerald-900/50 text-emerald-400 hover:bg-emerald-900"
              }`}
            >
              {code.active ? "Deactivate" : "Activate"}
            </button>
          </div>
        ))}
        {codes.length === 0 && (
          <p className="text-center text-sm text-zinc-500 py-4">
            No invite codes yet
          </p>
        )}
      </div>
    </div>
  );
}
