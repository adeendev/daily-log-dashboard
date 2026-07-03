"use client"

import { useMemo, useState } from "react"
import type { DevlogEntry } from "@/lib/github"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

export default function ActivityChart({
  entries,
}: {
  entries: DevlogEntry[]
}) {
  const [range, setRange] = useState<"week" | "month">("month")

  const data = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - (range === "week" ? 7 : 30))

    const filtered = entries.filter(
      (e) => new Date(`${e.date}T${e.time}`) >= cutoff
    )

    const counts: Record<string, number> = {}
    for (const e of filtered) {
      const dayLabel =
        range === "week"
          ? new Date(`${e.date}T${e.time}`).toLocaleDateString("en-US", {
              weekday: "short",
            })
          : e.date.slice(5)
      counts[dayLabel] = (counts[dayLabel] || 0) + 1
    }

    if (range === "week") {
      const order = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      return order.map((day) => ({ name: day, entries: counts[day] || 0 }))
    }

    const sorted = Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))
    return sorted.map(([name, entries]) => ({ name, entries }))
  }, [entries, range])

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-sky-400">Activity</h2>
        <div className="flex gap-1 text-xs font-mono">
          <button
            onClick={() => setRange("week")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              range === "week"
                ? "bg-sky-400/15 text-sky-400 border border-sky-400/20"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            week
          </button>
          <button
            onClick={() => setRange("month")}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              range === "month"
                ? "bg-sky-400/15 text-sky-400 border border-sky-400/20"
                : "text-zinc-500 hover:text-zinc-300 border border-transparent"
            }`}
          >
            month
          </button>
        </div>
      </div>
      <div className="glass rounded-xl p-4 card-shimmer">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgb(39,39,42)"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={{ stroke: "rgb(39,39,42)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#71717a", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(56,189,248,0.08)" }}
              contentStyle={{
                background: "rgb(24,24,27)",
                border: "1px solid rgb(63,63,70)",
                borderRadius: "8px",
                fontSize: "12px",
                fontFamily: "JetBrains Mono",
              }}
              labelStyle={{ color: "#a1a1aa" }}
            />
            <Bar
              dataKey="entries"
              fill="rgb(56,189,248)"
              radius={[3, 3, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
