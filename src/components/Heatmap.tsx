"use client"

import type { DevlogEntry } from "@/lib/github"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export default function Heatmap({ entries }: { entries: DevlogEntry[] }) {
  const counts: Record<string, number> = {}
  for (const e of entries) {
    counts[e.date] = (counts[e.date] || 0) + 1
  }

  const today = new Date()
  const cells: { date: string; count: number; day: number }[] = []

  for (let i = 51; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    cells.push({ date: key, count: counts[key] || 0, day: d.getDay() })
  }

  const maxCount = Math.max(...cells.map((c) => c.count), 1)

  const weeks: typeof cells[] = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
    if (weeks.length === 7) weeks.shift()
  }

  return (
    <section>
      <h2 className="text-lg font-bold mb-4 text-amber-400">Activity</h2>
      <div className="flex gap-1">
        <div className="flex flex-col gap-1 mr-1">
          {DAYS.map((d) => (
            <span key={d} className="text-[10px] text-zinc-600 h-3 leading-3">
              {d}
            </span>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}: ${cell.count} entries`}
                  className="h-3 w-3 rounded-[3px]"
                  style={{
                    backgroundColor:
                      cell.count === 0
                        ? "rgb(39,39,42)"
                        : `rgba(217,119,6,${0.15 + (cell.count / maxCount) * 0.85})`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
