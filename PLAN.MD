Here's the detailed plan for the dashboard — matches your stack, keeps it practical.

## Goal
A Next.js dashboard that reads `devlog.md` from your `Daily-log` repo and turns it into something you'd actually check daily — streaks, AI-summarized weekly recaps, repo breakdown.

---

## Phase 1: Project Setup

1. `npx create-next-app@latest daily-log-dashboard` — App Router, TypeScript, Tailwind: yes
2. Repo structure:
```
daily-log-dashboard/
├── app/
│   ├── page.tsx              # main dashboard
│   ├── api/
│   │   ├── devlog/route.ts   # fetches + parses devlog.md
│   │   └── summary/route.ts  # calls Groq for weekly summary
│   └── layout.tsx
├── components/
│   ├── StreakCounter.tsx
│   ├── Heatmap.tsx
│   ├── RepoBreakdown.tsx
│   ├── WeeklySummary.tsx
│   └── EntryList.tsx
├── lib/
│   ├── github.ts             # fetch devlog.md via GitHub API
│   ├── parseDevlog.ts        # parse markdown into structured entries
│   └── groq.ts               # AI summary logic
└── .env.local
```
3. Deploy target: Vercel (free tier, matches your existing stack)

---

## Phase 2: Data Layer

**`lib/github.ts`** — fetch raw `devlog.md` from your `Daily-log` repo via GitHub's raw content API (`raw.githubusercontent.com/adeendev/Daily-log/main/devlog.md`) or the Contents API if you want commit metadata too.

**`lib/parseDevlog.ts`** — parse each line into:
```ts
{
  date: string,
  time: string,
  repo: string,
  message: string
}
```
Since your log format is already structured (`- **date time** [repo]: message`), this is a straightforward regex parse — no need for a database. Keep it stateless: parse on each request or on ISR revalidation.

**Caching strategy:** Use Next.js ISR — `revalidate: 3600` (1 hour) on the page, so it doesn't hit GitHub's API on every visit but still stays fresh throughout the day.

---

## Phase 3: Core Features (build in this order)

**1. Entry List (do first — everything else depends on parsed data)**
- Simple reverse-chronological list of devlog entries
- Grouped by date

**2. Streak Counter**
- Calculate consecutive days with at least one entry
- Display current streak + longest streak
- Simple logic: sort dates, walk backward from today, count until a gap

**3. Calendar Heatmap**
- Use `react-calendar-heatmap` or build a custom grid with Tailwind (more control, matches your "premium handcrafted" UI preference)
- Color intensity = entries that day
- This is the visual anchor of the whole dashboard — spend the most design time here

**4. Repo Breakdown**
- Simple bar chart (recharts, since it's already in your available libraries) — entries grouped by repo name, this week vs this month toggle

**5. AI Weekly Summary**
- `api/summary/route.ts`: take last 7 days of parsed entries, send to Groq (same pattern as Kieto's AI labels)
- Prompt: "Summarize this week's dev activity in 3-4 sentences, plain language, no fluff"
- Cache the result (don't regenerate on every page load — store in Supabase or just regenerate once per day via a cron)

---

## Phase 4: AI Integration Detail

Since you already have Groq wired into Kieto, reuse the same client setup:

```ts
// lib/groq.ts
export async function generateWeeklySummary(entries: DevlogEntry[]) {
  const commitList = entries.map(e => `- [${e.repo}] ${e.message}`).join('\n');
  
  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant", // fast + cheap, fine for this
    messages: [{
      role: "user",
      content: `Summarize this week's development activity in 3-4 plain sentences, no fluff:\n${commitList}`
    }]
  });
  
  return response.choices[0].message.content;
}
```

Store summaries in a lightweight table (Supabase, since you already run it for Kieto) keyed by week — avoids re-calling the API on every visit.

---

## Phase 5: Design Direction

Matches your stated preference for clean, distinctive, premium-feeling UI:
- Dark background, same amber `#d97706` accent you use for Kieto's brand — keeps a consistent personal design language across your tools
- Heatmap as the hero element, not buried below the fold
- Weekly AI summary in a card at the top — this is the thing you'll actually read daily
- Monospace font (JetBrains Mono, already in your stack) for dates/repo names, keeps it feeling like a dev tool not a consumer app

---

## Phase 6: Auth (optional, decide based on use)

- If this is just for you: no auth needed, just don't index it in search engines (`robots.txt` disallow) or gate it behind a simple password via middleware
- If you want to eventually show it publicly (portfolio piece, "look I track my own dev activity transparently") — make it public by design, no auth, since the data's harmless

---

## Phase 7: Ship Order

1. Parse + display raw entries (day 1 — get data flowing)
2. Streak counter (cheap, quick win)
3. Heatmap (the visual centerpiece — worth 2-3 focused sessions to get right)
4. Repo breakdown chart
5. AI summary (last — depends on everything else being stable)
6. Polish pass — animations, empty states, mobile responsiveness

---

Want me to scaffold the actual Next.js project now — starting with the parser + entry list + heatmap, since those are the foundation everything else builds on?