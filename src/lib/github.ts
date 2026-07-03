import { promises as fs } from "fs"
import path from "path"

export async function fetchDevlog(): Promise<string> {
  const filePath = path.join(process.cwd(), "devlog.md")
  return fs.readFile(filePath, "utf-8")
}

export interface DevlogEntry {
  date: string
  time: string
  message: string
}

export function parseDevlog(markdown: string): DevlogEntry[] {
  const lines = markdown.split("\n").filter(Boolean)
  const entries: DevlogEntry[] = []
  const regex = /^\*\*(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\*\*:\s(.+)$/

  for (const line of lines) {
    const match = line.match(regex)
    if (match) {
      const [date, time] = match[1].split(" ")
      entries.push({ date, time, message: match[2] })
    }
  }

  return entries.reverse()
}
