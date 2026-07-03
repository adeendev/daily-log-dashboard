import { NextResponse } from "next/server"

interface ContributionDay {
  date: string
  count: number
}

interface GitHubResponse {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: {
            contributionDays: {
              date: string
              contributionCount: number
            }[]
          }[]
        }
      }
    }
  }
  errors?: { message: string }[]
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN
  if (!token) {
    return NextResponse.json(
      { error: "GITHUB_TOKEN not configured" },
      { status: 500 }
    )
  }

  const today = new Date()
  const dayOfWeek = today.getDay()
  const lastSat = new Date(today)
  lastSat.setDate(today.getDate() + (6 - dayOfWeek))

  const startDate = new Date(lastSat)
  startDate.setDate(startDate.getDate() - 52 * 7 + 1)

  const from = startDate.toISOString()
  const to = lastSat.toISOString()

  const query = `
    query($username: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $username) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "daily-log-dashboard",
      },
      body: JSON.stringify({
        query,
        variables: { username: "adeendev", from, to },
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      return NextResponse.json(
        { error: `GitHub API error: ${res.status} — ${errText}` },
        { status: 502 }
      )
    }

    const json: GitHubResponse = await res.json()

    if (json.errors) {
      return NextResponse.json(
        { error: json.errors.map((e) => e.message).join("; ") },
        { status: 502 }
      )
    }

    const calendar =
      json.data?.user?.contributionsCollection?.contributionCalendar
    if (!calendar) {
      return NextResponse.json({ contributions: [] })
    }

    const contributions: ContributionDay[] = []
    const seen = new Set<string>()
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays) {
        if (!seen.has(day.date)) {
          seen.add(day.date)
          contributions.push({ date: day.date, count: day.contributionCount })
        }
      }
    }

    return NextResponse.json({ contributions })
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json(
      { error: `Internal error: ${errorMessage}` },
      { status: 500 }
    )
  }
}
