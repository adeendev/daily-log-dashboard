"use client"

import { useState } from "react"

export default function AutoCommit() {
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")
  const [statusText, setStatusText] = useState("")
  const [aiLoading, setAiLoading] = useState(false)

  const handleCommit = async () => {
    setStatus("loading")
    setStatusText("")
    try {
      const res = await fetch("/api/auto-commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: message.trim() || "Daily heartbeat — streak maintainer",
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setStatus("success")
        setStatusText(data.message || "Committed successfully!")
        setMessage("")
      } else {
        setStatus("error")
        setStatusText(data.error || "Commit failed")
      }
    } catch {
      setStatus("error")
      setStatusText("Network error — check your connection")
    }
  }

  const handleAiGenerate = async () => {
    setAiLoading(true)
    try {
      const res = await fetch("/api/auto-commit/generate")
      const data = await res.json()
      if (res.ok && data.message) {
        setMessage(data.message)
      } else {
        setMessage("")
      }
    } catch {
      setMessage("")
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <section>
      <div className="glass rounded-xl p-5 card-shimmer">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-sky-400">Streak Keeper</h2>
          <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">
            auto-commit
          </span>
        </div>

        <p className="text-xs text-zinc-500 mb-4 font-mono leading-relaxed">
          Push a log entry to keep your GitHub contribution streak alive. AI can generate a realistic message from your history.
        </p>

        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message or use AI generate..."
            className="flex-1 bg-black/50 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 font-mono placeholder:text-zinc-700 focus:outline-none focus:border-sky-500/40 focus:ring-1 focus:ring-sky-500/20 transition-all"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCommit()
            }}
          />
          <button
            onClick={handleCommit}
            disabled={status === "loading"}
            className="px-4 py-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 rounded-lg text-sm font-mono hover:bg-sky-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
          >
            {status === "loading" ? (
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-sky-400 rounded-full animate-pulse" />
                push
              </span>
            ) : (
              "Push"
            )}
          </button>
        </div>

        <button
          onClick={handleAiGenerate}
          disabled={aiLoading}
          className="w-full py-2 text-xs font-mono text-zinc-600 hover:text-sky-400 border border-zinc-800/50 rounded-lg hover:border-sky-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {aiLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-1 w-1 bg-sky-400 rounded-full animate-pulse" />
              AI thinking...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-1.5">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
              </svg>
              Generate with AI
            </span>
          )}
        </button>

        <div className="mt-3 text-xs font-mono">
          {status === "loading" && (
            <span className="text-zinc-500 flex items-center gap-2">
              <span className="h-1 w-1 bg-sky-400 rounded-full animate-pulse" />
              Pushing to GitHub...
            </span>
          )}
          {status === "success" && (
            <span className="text-emerald-400/80 flex items-center gap-1.5">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              {statusText}
            </span>
          )}
          {status === "error" && (
            <span className="text-red-400/80 flex items-center gap-1.5">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
              {statusText}
            </span>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-zinc-800/50">
          <p className="text-[10px] text-zinc-700 font-mono">
            Tip: Set up a cron job or GitHub Action to auto-push daily via{" "}
            <code className="text-zinc-600 bg-zinc-900 px-1 rounded">POST /api/auto-commit</code>
          </p>
        </div>
      </div>
    </section>
  )
}
