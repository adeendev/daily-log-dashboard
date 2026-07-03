import Groq from "groq-sdk"

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! })

export async function generateWeeklySummary(
  entries: { date: string; message: string }[]
): Promise<string> {
  const commitList = entries
    .map((e) => `- [${e.date}] ${e.message}`)
    .join("\n")

  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "user",
        content: `Summarize this week's development activity in 3-4 plain sentences, no fluff:\n${commitList}`,
      },
    ],
  })

  return response.choices[0]?.message?.content ?? "No summary available."
}

export async function generateCommitMessage(
  previousEntries: { date: string; message: string }[]
): Promise<string> {
  const recent = previousEntries.slice(-10)
  const context = recent
    .map((e) => `- [${e.date}] ${e.message}`)
    .join("\n")

  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "user",
        content: `I maintain a devlog. Based on this recent entry history, generate ONE realistic short development log entry (max 80 chars) that sounds like genuine ongoing work. Return ONLY the message text, nothing else:\n\n${context}`,
      },
    ],
  })

  return (
    response.choices[0]?.message?.content?.trim() ??
    "Daily development work and maintenance"
  )
}
