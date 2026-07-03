"use client"

import type { DevlogEntry } from "@/lib/github"

export default function StreakCounter({
  entries,
}: {
  entries: DevlogEntry[]
}) {
  const dates = [...new Set(entries.map((e) => e.date))].sort()

  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0
  const today = new Date()

  for (let i = dates.length - 1; i >= 0; i--) {
    const entryDate = new Date(dates[i] + "T00:00:00")
    const diffDays = Math.round(
      (today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (i === dates.length - 1) {
      if (diffDays <= 1) {
        currentStreak = 1
        tempStreak = 1
      }
      continue
    }

    const prevDate = new Date(dates[i + 1] + "T00:00:00")
    const gap = Math.round(
      (prevDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (gap === 1) {
      tempStreak++
      if (diffDays <= 1) currentStreak = tempStreak
    } else {
      longestStreak = Math.max(longestStreak, tempStreak)
      tempStreak = 1
      if (diffDays > 1) currentStreak = 0
    }
  }

  longestStreak = Math.max(longestStreak, tempStreak)

  return (
    <div className="flex gap-8">
      <div>
        <p className="text-3xl font-bold text-amber-400">{currentStreak}</p>
        <p className="text-xs text-zinc-500 font-mono">current streak</p>
      </div>
      <div>
        <p className="text-3xl font-bold text-zinc-400">{longestStreak}</p>
        <p className="text-xs text-zinc-500 font-mono">longest streak</p>
      </div>
    </div>
  )
}
