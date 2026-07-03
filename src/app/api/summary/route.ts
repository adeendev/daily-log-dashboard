import { NextResponse } from "next/server"
import { fetchDevlog, parseDevlog } from "@/lib/github"
import { generateWeeklySummary } from "@/lib/groq"

export async function GET() {
  try {
    const markdown = await fetchDevlog()
    const entries = parseDevlog(markdown)

    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const weekEntries = entries.filter(
      (e) => new Date(`${e.date}T${e.time}`) >= weekAgo
    )

    if (weekEntries.length === 0) {
      return NextResponse.json({ summary: "No activity this week." })
    }

    const summary = await generateWeeklySummary(weekEntries)
    return NextResponse.json({ summary })
  } catch {
    return NextResponse.json(
      { summary: "Failed to generate summary." },
      { status: 500 }
    )
  }
}
