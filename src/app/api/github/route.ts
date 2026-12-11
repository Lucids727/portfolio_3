import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export const revalidate = 3600;

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function computeStats(days: ContributionDay[]) {
  let total = 0;
  let longestStreak = 0;
  let currentStreak = 0;
  let bestDay = { date: "", count: 0 };
  let lastCommitDate = "";

  for (const d of days) {
    total += d.count;
    if (d.count > 0) {
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
      if (d.count > bestDay.count) bestDay = { date: d.date, count: d.count };
      lastCommitDate = d.date;
    } else {
      currentStreak = 0;
    }
  }

  return { total, longestStreak, bestDay, lastCommitDate };
}

export async function GET() {
  const username = siteConfig.github.username;
  const token = process.env.GITHUB_TOKEN;

  // 1. Optional GitHub GraphQL API when GITHUB_TOKEN is provided
  if (token) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                  }
                }
              }
            }
          }
        }
      `;
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { login: username } }),
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const json = await res.json();
        const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
        if (cal?.weeks) {
          const levelMap: Record<string, 0 | 1 | 2 | 3 | 4> = {
            NONE: 0,
            FIRST_QUARTILE: 1,
            SECOND_QUARTILE: 2,
            THIRD_QUARTILE: 3,
            FOURTH_QUARTILE: 4,
          };
          const weeks: ContributionDay[][] = cal.weeks.map(
            (w: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
              w.contributionDays.map((d) => ({
                date: d.date,
                count: d.contributionCount,
                level: levelMap[d.contributionLevel] ?? 0,
              }))
          );
          const flat = weeks.flat();
          const stats = computeStats(flat);
          return NextResponse.json({
            username,
            degraded: false,
            totalContributions: cal.totalContributions ?? stats.total,
            longestStreak: stats.longestStreak,
            bestDay: stats.bestDay,
            lastCommitDate: stats.lastCommitDate,
            weeks: weeks.slice(-26),
          });
        }
      }
    } catch {
      // fall through to public endpoint
    }
  }

  // 2. Public contribution calendar proxy (no token required)
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`gh-contrib ${res.status}`);
    const data = (await res.json()) as {
      total?: { lastYear?: number };
      contributions?: ContributionDay[];
    };

    const days = data.contributions ?? [];
    const stats = computeStats(days);

    // Group into 7-day weeks, keeping last 26 weeks (~6 months) for clean responsive display
    const weeks: ContributionDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return NextResponse.json({
      username,
      degraded: false,
      totalContributions: data.total?.lastYear ?? stats.total,
      longestStreak: stats.longestStreak,
      bestDay: stats.bestDay,
      lastCommitDate: stats.lastCommitDate,
      weeks: weeks.slice(-26),
    });
  } catch {
    // 3. Graceful fallback if both external sources are unreachable
    return NextResponse.json({
      username,
      degraded: true,
      totalContributions: 0,
      longestStreak: 0,
      bestDay: { date: "", count: 0 },
      lastCommitDate: "",
      weeks: [],
    });
  }
}
