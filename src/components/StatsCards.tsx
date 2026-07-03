"use client"

import { useMemo } from "react"
import type { DevlogEntry } from "@/lib/github"
import { format, differenceInCalendarDays } from "date-fns"

export default function StatsCards({
  entries,
}: {
  entries: DevlogEntry[]
}) {
  const stats = useMemo(() => {
    const uniqueDates = [...new Set(entries.map((e) => e.date))].sort()
    const today = new Date()
    const todayStr = format(today, "yyyy-MM-dd")
    const todayEntries = entries.filter((e) => e.date === todayStr).length

    const totalDaysActive = uniqueDates.length

    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const weekEntries = entries.filter(
      (e) => new Date(`${e.date}T${e.time}`) >= weekAgo
    ).length

    const monthAgo = new Date()
    monthAgo.setDate(monthAgo.getDate() - 30)
    const monthEntries = entries.filter(
      (e) => new Date(`${e.date}T${e.time}`) >= monthAgo
    ).length

    const firstDate = uniqueDates[0]
    const daysSinceFirst = firstDate
      ? differenceInCalendarDays(today, new Date(firstDate))
      : 0

    return {
      totalEntries: entries.length,
      todayEntries,
      totalDaysActive,
      weekEntries,
      monthEntries,
      daysSinceFirst,
    }
  }, [entries])

  const cards = [
    {
      label: "Total Entries",
      value: stats.totalEntries.toLocaleString(),
      subtitle: `over ${stats.daysSinceFirst} days`,
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      ),
    },
    {
      label: "Today",
      value: stats.todayEntries.toLocaleString(),
      subtitle: stats.todayEntries > 0 ? "entries logged" : "no entries yet",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
        </svg>
      ),
    },
    {
      label: "This Week",
      value: stats.weekEntries.toLocaleString(),
      subtitle: "entries in 7 days",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
        </svg>
      ),
    },
    {
      label: "This Month",
      value: stats.monthEntries.toLocaleString(),
      subtitle: "entries in 30 days",
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5m.75-9 3-3 2.148 2.148A12.061 12.061 0 0 1 16.5 7.605" />
        </svg>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="relative overflow-hidden rounded-xl p-4 glass card-shimmer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
              {card.label}
            </span>
            <span className="text-sky-500/70">{card.icon}</span>
          </div>
          <p className="text-2xl font-bold text-zinc-100 tabular-nums">
            {card.value}
          </p>
          <p className="text-[11px] font-mono text-zinc-600 mt-0.5">
            {card.subtitle}
          </p>
        </div>
      ))}
    </div>
  )
}
