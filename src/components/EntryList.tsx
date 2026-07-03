"use client"

import { useState, useMemo } from "react"
import type { DevlogEntry } from "@/lib/github"

export default function EntryList({ entries }: { entries: DevlogEntry[] }) {
  const [search, setSearch] = useState("")
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = useMemo(() => {
    if (!search.trim()) return entries
    const q = search.toLowerCase()
    return entries.filter((e) => e.message.toLowerCase().includes(q))
  }, [entries, search])

  const grouped: Record<string, DevlogEntry[]> = {}
  for (const entry of filtered) {
    if (!grouped[entry.date]) grouped[entry.date] = []
    grouped[entry.date].push(entry)
  }

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))
  const displayDates = expanded
    ? sortedDates
    : sortedDates.slice(0, 14)

  const hasMore = sortedDates.length > 14 && !expanded

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-sky-400">Recent Entries</h2>
        <span className="text-[10px] font-mono text-zinc-600">
          {filtered.length} entries
        </span>
      </div>

      <div className="relative mb-4">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
          />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search entries..."
          className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-300 font-mono placeholder:text-zinc-700 focus:outline-none focus:border-sky-500/40 focus:ring-1 focus:ring-sky-500/20 transition-all"
        />
      </div>

      <div className="space-y-5">
        {displayDates.length === 0 ? (
          <p className="text-sm text-zinc-600 font-mono text-center py-8">
            {search ? "No entries match your search." : "No entries yet."}
          </p>
        ) : (
          displayDates.map((date) => {
            const dayEntries = grouped[date]
            const d = new Date(date + "T00:00:00")
            const dayName = d.toLocaleDateString("en-US", { weekday: "short" })

            return (
              <div key={date}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-zinc-600 bg-zinc-900/80 px-2 py-0.5 rounded">
                    {date}
                  </span>
                  <span className="text-[10px] text-zinc-700 font-mono">
                    {dayName}
                  </span>
                  <span className="text-[10px] text-zinc-700 font-mono ml-auto">
                    {dayEntries.length} log{dayEntries.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <ul className="space-y-1">
                  {dayEntries.map((e, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-sm group hover:bg-zinc-900/30 rounded-lg px-2 -mx-2 py-1 transition-colors"
                    >
                      <span className="font-mono text-zinc-600 w-12 shrink-0 tabular-nums group-hover:text-zinc-400 transition-colors">
                        {e.time}
                      </span>
                      <span className="text-zinc-300 group-hover:text-zinc-100 transition-colors">
                        {e.message}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })
        )}
      </div>

      {hasMore && (
        <button
          onClick={() => setExpanded("all")}
          className="mt-5 w-full py-2 text-xs font-mono text-zinc-600 hover:text-zinc-400 border border-zinc-800/50 rounded-lg hover:border-zinc-700 transition-all"
        >
          Show all {filtered.length} entries
        </button>
      )}

      {expanded && sortedDates.length > 14 && (
        <button
          onClick={() => setExpanded(null)}
          className="mt-3 w-full py-2 text-xs font-mono text-zinc-600 hover:text-zinc-400 border border-zinc-800/50 rounded-lg hover:border-zinc-700 transition-all"
        >
          Show less
        </button>
      )}
    </section>
  )
}
