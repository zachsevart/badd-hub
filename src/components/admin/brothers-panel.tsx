"use client";

import { useState, useEffect } from "react";

interface BrotherData {
  id: string;
  name: string;
  phone: string;
  role: string;
  createdAt: string;
}

const roles = ["RIDER", "DRIVER", "ADMIN"] as const;

export function BrothersPanel() {
  const [brothers, setBrothers] = useState<BrotherData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBrothers();
  }, []);

  async function fetchBrothers() {
    try {
      const res = await fetch("/api/admin/brothers");
      if (res.ok) {
        const data = await res.json();
        setBrothers(data.brothers);
      }
    } catch {
      setError("Failed to load brothers");
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(id: string, role: string) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/brothers/${id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error);
        return;
      }

      fetchBrothers();
    } catch {
      setError("Failed to update role");
    }
  }

  if (loading) {
    return <div className="text-center text-zinc-500 py-8">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="text-sm text-zinc-400">
        {brothers.length} {brothers.length === 1 ? "brother" : "brothers"} registered
      </div>

      <div className="space-y-2">
        {brothers.map((bro) => (
          <div
            key={bro.id}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-white">{bro.name}</p>
              <p className="text-xs text-zinc-500">{bro.phone}</p>
            </div>
            <select
              value={bro.role}
              onChange={(e) => handleRoleChange(bro.id, e.target.value)}
              className="rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
