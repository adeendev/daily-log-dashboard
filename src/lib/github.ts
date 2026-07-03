export async function fetchDevlog(): Promise<string> {
  const res = await fetch(
    "https://raw.githubusercontent.com/adeendev/Daily-log/main/devlog.md",
    { next: { revalidate: 3600 } }
  )

  if (!res.ok) throw new Error("Failed to fetch devlog.md")

  return res.text()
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
