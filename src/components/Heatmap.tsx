"use client"

import { useMemo } from "react"
import type { DevlogEntry } from "@/lib/github"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

export default function Heatmap({
  entries,
  contributions,
}: {
  entries: DevlogEntry[]
  contributions?: { date: string; count: number }[]
}) {
  const { weeks, monthLabels } = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const e of entries) {
      counts[e.date] = (counts[e.date] || 0) + 1
    }
    if (contributions) {
      for (const c of contributions) {
        counts[c.date] = (counts[c.date] || 0) + c.count
      }
    }

    const today = new Date()
    const dayOfWeek = today.getDay()
    const lastSat = new Date(today)
    lastSat.setDate(today.getDate() + (6 - dayOfWeek))

    const startDate = new Date(lastSat)
    startDate.setDate(startDate.getDate() - 52 * 7 + 1)

    const allDays: { date: string; count: number; day: number }[] = []
    const cursor = new Date(startDate)
    while (cursor <= lastSat) {
      const key = cursor.toISOString().slice(0, 10)
      allDays.push({ date: key, count: counts[key] || 0, day: cursor.getDay() })
      cursor.setDate(cursor.getDate() + 1)
    }

    const allWeeks: typeof allDays[] = []
    for (let i = 0; i < allDays.length; i += 7) {
      allWeeks.push(allDays.slice(i, i + 7))
    }
    if (allWeeks.length > 53) allWeeks.shift()

    const labels: { index: number; label: string }[] = []
    allWeeks.forEach((week, wi) => {
      const mid = week[Math.floor(week.length / 2)]
      if (mid) {
        const m = parseInt(mid.date.slice(5, 7), 10) - 1
        const prev = labels[labels.length - 1]
        if (!prev || prev.label !== MONTHS[m]) {
          labels.push({ index: wi, label: MONTHS[m] })
        }
      }
    })

    return { weeks: allWeeks, monthLabels: labels }
  }, [entries, contributions])

  const getColor = (count: number) => {
    if (count === 0) return "rgb(39,39,42)"
    if (count === 1) return "rgba(56,189,248,0.25)"
    if (count === 2) return "rgba(56,189,248,0.45)"
    if (count === 3) return "rgba(56,189,248,0.65)"
    return "rgba(56,189,248,0.85)"
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-sky-400">Contribution Map</h2>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-600">
          <span>Less</span>
          <div className="flex gap-0.5">
            <div className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: "rgb(39,39,42)" }} />
            <div className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: "rgba(56,189,248,0.25)" }} />
            <div className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: "rgba(56,189,248,0.45)" }} />
            <div className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: "rgba(56,189,248,0.65)" }} />
            <div className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: "rgba(56,189,248,0.85)" }} />
          </div>
          <span>More</span>
        </div>
      </div>
      <div className="glass rounded-xl p-4 card-shimmer overflow-x-auto">
        <div className="flex gap-1 min-w-fit">
          <div className="flex flex-col gap-1 mr-1">
            {DAYS.map((d) => (
              <span key={d} className="text-[10px] text-zinc-600 h-3 leading-3 w-6">
                {d}
              </span>
            ))}
          </div>
          <div>
            <div className="flex gap-0.5 mb-1 ml-0.5" style={{ paddingLeft: 0 }}>
              {monthLabels.map((m, i) => (
                <span
                  key={m.index}
                  className="text-[10px] text-zinc-600 font-mono"
                  style={{ marginLeft: i === 0 ? 0 : (m.index - monthLabels[i - 1].index) * 8 }}
                >
                  {m.label}
                </span>
              ))}
            </div>
            <div className="flex gap-0.5">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-0.5">
                  {week.map((cell) => (
                    <div
                      key={cell.date}
                      title={`${cell.date}: ${cell.count} entr${cell.count === 1 ? "y" : "ies"}`}
                      className="h-3 w-3 rounded-[3px] transition-colors duration-200 hover:ring-1 hover:ring-sky-400/40"
                      style={{ backgroundColor: getColor(cell.count) }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
