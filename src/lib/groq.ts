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
