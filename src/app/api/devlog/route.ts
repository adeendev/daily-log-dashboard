import { NextResponse } from "next/server"
import { fetchDevlog, parseDevlog } from "@/lib/github"

export async function GET() {
  try {
    const markdown = await fetchDevlog()
    const entries = parseDevlog(markdown)
    return NextResponse.json(entries)
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch devlog" },
      { status: 500 }
    )
  }
}
