"use client"

import { useEffect, useState } from "react"
import type { DevlogEntry } from "@/lib/github"
import StatsCards from "@/components/StatsCards"
import StreakCounter from "@/components/StreakCounter"
import Navbar from "@/components/Navbar"
import Heatmap from "@/components/Heatmap"
import ActivityChart from "@/components/ActivityChart"
import RepoBreakdown from "@/components/RepoBreakdown"
import WeeklySummary from "@/components/WeeklySummary"
import AutoCommit from "@/components/AutoCommit"
import EntryList from "@/components/EntryList"

export default function Home() {
  const [entries, setEntries] = useState<DevlogEntry[]>([])
  const [contributions, setContributions] = useState<{ date: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch("/api/devlog").then((r) => r.json()),
      fetch("/api/contributions")
        .then((r) => r.json())
        .then((d) => (d.contributions ? d.contributions : []))
        .catch(() => []),
    ])
      .then(([entriesData, contributionsData]) => {
        if (Array.isArray(entriesData)) setEntries(entriesData)
        if (Array.isArray(contributionsData)) setContributions(contributionsData)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-zinc-100 font-sans flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 bg-sky-500 rounded-full animate-bounce [animation-delay:0ms]" />
            <span className="h-2.5 w-2.5 bg-sky-500 rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="h-2.5 w-2.5 bg-sky-500 rounded-full animate-bounce [animation-delay:300ms]" />
          </div>
          <p className="text-xs font-mono text-zinc-600">loading dashboard</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        <StatsCards entries={entries} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <WeeklySummary />
            <Heatmap entries={entries} contributions={contributions} />
            <ActivityChart entries={entries} />
            <RepoBreakdown entries={entries} />
          </div>
          <div className="space-y-8">
            <div className="glass rounded-xl p-5 card-shimmer">
              <h2 className="text-lg font-bold mb-4 text-sky-400">Streak</h2>
              <StreakCounter entries={entries} />
            </div>
            <AutoCommit />
            <EntryList entries={entries} />
          </div>
        </div>

        <footer className="border-t border-zinc-800/50 pt-6 pb-8 text-center">
          <p className="text-[11px] font-mono text-zinc-700">
            Built with Next.js &middot; Data from devlog.md &middot;{" "}
            <span className="text-sky-500/60">auto-commits keep the streak alive</span>
          </p>
        </footer>
      </main>
    </div>
  )
}
