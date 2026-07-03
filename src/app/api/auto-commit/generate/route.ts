import { NextResponse } from "next/server"
import { fetchDevlog, parseDevlog } from "@/lib/github"
import { generateCommitMessage } from "@/lib/groq"

export async function GET() {
  try {
    const markdown = await fetchDevlog()
    const entries = parseDevlog(markdown)

    const message = await generateCommitMessage(entries)
    return NextResponse.json({ message })
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json(
      { error: `AI generation failed: ${errorMessage}` },
      { status: 500 }
    )
  }
}
