"use client"

import { useEffect, useState } from "react"

export default function WeeklySummary() {
  const [summary, setSummary] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/summary")
      .then((r) => r.json())
      .then((d) => {
        setSummary(d.summary)
        setLoading(false)
      })
      .catch(() => {
        setSummary("Failed to load summary.")
        setLoading(false)
      })
  }, [])

  return (
    <section className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
      <h2 className="text-lg font-bold mb-3 text-amber-400">Weekly Recap</h2>
      {loading ? (
        <div className="flex gap-1">
          <span className="h-2 w-2 bg-zinc-600 rounded-full animate-bounce [animation-delay:0ms]" />
          <span className="h-2 w-2 bg-zinc-600 rounded-full animate-bounce [animation-delay:150ms]" />
          <span className="h-2 w-2 bg-zinc-600 rounded-full animate-bounce [animation-delay:300ms]" />
        </div>
      ) : (
        <p className="text-sm text-zinc-300 leading-relaxed">{summary}</p>
      )}
    </section>
  )
}
