"use client";

import { useState } from "react";
import { InviteCodesPanel } from "./invite-codes-panel";
import { BrothersPanel } from "./brothers-panel";
import { RidesPanel } from "./rides-panel";
import { DriversPanel } from "./drivers-panel";

type Tab = "brothers" | "rides" | "invites" | "drivers";

const tabs: { key: Tab; label: string }[] = [
  { key: "brothers", label: "Brothers" },
  { key: "rides", label: "Rides" },
  { key: "invites", label: "Invite Codes" },
  { key: "drivers", label: "Drivers" },
];

export function AdminDashboardClient() {
  const [activeTab, setActiveTab] = useState<Tab>("brothers");

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 rounded-lg bg-zinc-900 border border-zinc-800 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:text-zinc-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel content */}
      {activeTab === "brothers" && <BrothersPanel />}
      {activeTab === "rides" && <RidesPanel />}
      {activeTab === "invites" && <InviteCodesPanel />}
      {activeTab === "drivers" && <DriversPanel />}
    </div>
  );
}
