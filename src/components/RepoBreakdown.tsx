"use client"

import { useState, useMemo } from "react"
import type { DevlogEntry } from "@/lib/github"

export default function RepoBreakdown({
  entries,
}: {
  entries: DevlogEntry[]
}) {
  const [range, setRange] = useState<"week" | "month">("week")

  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - (range === "week" ? 7 : 30))

  const filtered = entries.filter(
    (e) => new Date(`${e.date}T${e.time}`) >= cutoff
  )

  const repos = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const e of filtered) {
      const match = e.message.match(/^([^/]+)\/([^:]+)/)
      const repo = match ? match[1].trim() : "other"
      counts[repo] = (counts[repo] || 0) + 1
    }
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
  }, [filtered])

  if (repos.length === 0) {
    return (
      <section>
        <h2 className="text-lg font-bold mb-4 text-amber-400">
          Repo Breakdown
        </h2>
        <p className="text-sm text-zinc-500">No data for this period.</p>
      </section>
    )
  }

  const maxCount = Math.max(...repos.map(([, c]) => c))

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-amber-400">Repo Breakdown</h2>
        <div className="flex gap-1 text-xs font-mono">
          <button
            onClick={() => setRange("week")}
            className={`px-2 py-1 rounded ${range === "week" ? "bg-amber-400/20 text-amber-400" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            week
          </button>
          <button
            onClick={() => setRange("month")}
            className={`px-2 py-1 rounded ${range === "month" ? "bg-amber-400/20 text-amber-400" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            month
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {repos.map(([name, count]) => (
          <div key={name}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-mono text-zinc-300">{name}</span>
              <span className="text-zinc-500">{count}</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
