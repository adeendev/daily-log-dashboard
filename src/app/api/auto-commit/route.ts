import { NextResponse } from "next/server"

interface GitHubFileResponse {
  content: string
  sha: string
  encoding: string
}

export async function POST(request: Request) {
  try {
    if (process.env.CRON_SECRET) {
      const origin = request.headers.get("origin") || ""
      const host = request.headers.get("host") || ""
      const isSameOrigin = origin.includes(host) || !origin
      if (!isSameOrigin) {
        const auth = request.headers.get("authorization")
        if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
      }
    }

    const token = process.env.GITHUB_TOKEN
    if (!token) {
      return NextResponse.json(
        { error: "GITHUB_TOKEN not configured — set it in .env.local" },
        { status: 500 }
      )
    }

    const { message } = await request.json()
    const commitMessage =
      typeof message === "string" && message.trim()
        ? message.trim()
        : `Daily heartbeat — ${new Date().toISOString().slice(0, 16).replace("T", " ")}`

    const now = new Date()
    const timestamp =
      now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5)

    const owner = "adeendev"
    const repo = "Daily-log"
    const path = "devlog.md"
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`

    const headers: HeadersInit = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "daily-log-dashboard",
    }

    const getRes = await fetch(apiUrl, { headers })
    if (!getRes.ok) {
      const errText = await getRes.text()
      return NextResponse.json(
        { error: `GitHub fetch failed: ${getRes.status} — ${errText}` },
        { status: 502 }
      )
    }

    const fileData: GitHubFileResponse = await getRes.json()
    const existingContent = Buffer.from(fileData.content, "base64").toString(
      "utf-8"
    )

    const newEntry = `**${timestamp}**: ${commitMessage}\n`
    const updatedContent = existingContent + newEntry

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `[auto] ${commitMessage}`,
        content: Buffer.from(updatedContent).toString("base64"),
        sha: fileData.sha,
      }),
    })

    if (!putRes.ok) {
      const errText = await putRes.text()
      return NextResponse.json(
        { error: `GitHub commit failed: ${putRes.status} — ${errText}` },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Committed: "${commitMessage}"`,
      entry: newEntry.trim(),
    })
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json(
      { error: `Internal error: ${errorMessage}` },
      { status: 500 }
    )
  }
}
