"use client"

import { useEffect, useState } from "react"
import type { DevlogEntry } from "@/lib/github"
import StreakCounter from "@/components/StreakCounter"
import Heatmap from "@/components/Heatmap"
import RepoBreakdown from "@/components/RepoBreakdown"
import WeeklySummary from "@/components/WeeklySummary"
import EntryList from "@/components/EntryList"

export default function Home() {
  const [entries, setEntries] = useState<DevlogEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/devlog")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setEntries(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans">
      <header className="border-b border-zinc-800">
        <div className="mx-auto max-w-5xl px-6 py-6">
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-amber-400">~/</span>dev
          </h1>
          <p className="text-sm text-zinc-500 font-mono mt-1">
            adeendev/Daily-log &middot; activity dashboard
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex gap-1">
              <span className="h-2 w-2 bg-amber-500 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="h-2 w-2 bg-amber-500 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="h-2 w-2 bg-amber-500 rounded-full animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <WeeklySummary />
              <Heatmap entries={entries} />
              <RepoBreakdown entries={entries} />
            </div>
            <div className="space-y-8">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
                <StreakCounter entries={entries} />
              </div>
              <EntryList entries={entries} />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
