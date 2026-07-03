"use client"

import type { DevlogEntry } from "@/lib/github"

export default function EntryList({ entries }: { entries: DevlogEntry[] }) {
  const grouped: Record<string, DevlogEntry[]> = {}
  for (const entry of entries) {
    if (!grouped[entry.date]) grouped[entry.date] = []
    grouped[entry.date].push(entry)
  }

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  return (
    <section>
      <h2 className="text-lg font-bold mb-4 text-amber-400">Recent Entries</h2>
      <div className="space-y-6">
        {sortedDates.slice(0, 14).map((date) => (
          <div key={date}>
            <h3 className="text-sm font-mono text-zinc-500 mb-2">{date}</h3>
            <ul className="space-y-1.5">
              {grouped[date].map((e, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="font-mono text-zinc-600 w-12 shrink-0">
                    {e.time}
                  </span>
                  <span className="text-zinc-300">{e.message}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
