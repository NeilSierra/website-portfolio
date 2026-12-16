export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface RecentRepo {
  name: string;
  url: string;
  language: string | null;
  pushedAt: string;
}

export interface GitHubActivityData {
  ok: boolean;
  username: string;
  profileUrl: string;
  totalContributions: number;
  weeks: ContributionDay[][];
  recentRepos: RecentRepo[];
}

interface ContributionsApiResponse {
  total?: Record<string, number>;
  contributions?: Array<{
    date: string;
    count: number;
    level: number;
  }>;
}

interface GitHubRepoApiItem {
  name: string;
  html_url: string;
  language: string | null;
  pushed_at: string;
  fork: boolean;
}

function clampLevel(level: number): 0 | 1 | 2 | 3 | 4 {
  if (level <= 0) return 0;
  if (level >= 4) return 4;
  return level as 1 | 2 | 3;
}

function groupIntoWeeks(days: ContributionDay[]): ContributionDay[][] {
  // Show the most recent 24 weeks (168 days) for a crisp, readable dot matrix
  const recentDays = days.slice(-168);
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < recentDays.length; i += 7) {
    weeks.push(recentDays.slice(i, i + 7));
  }
  return weeks;
}

export async function getGitHubActivity(
  username: string
): Promise<GitHubActivityData> {
  const profileUrl = `https://github.com/${username}`;

  try {
    const [contribRes, reposRes] = await Promise.all([
      fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 3600 },
      }),
      fetch(
        `https://api.github.com/users/${username}/repos?sort=pushed&per_page=6`,
        {
          headers: { Accept: 'application/vnd.github+json' },
          signal: AbortSignal.timeout(4000),
          next: { revalidate: 3600 },
        }
      ),
    ]);

    let totalContributions = 0;
    let weeks: ContributionDay[][] = [];

    if (contribRes.ok) {
      const json = (await contribRes.json()) as ContributionsApiResponse;
      totalContributions = json.total?.lastYear ?? 0;
      const days: ContributionDay[] = (json.contributions ?? []).map((d) => ({
        date: d.date,
        count: d.count,
        level: clampLevel(d.level),
      }));
      weeks = groupIntoWeeks(days);
    }

    let recentRepos: RecentRepo[] = [];
    if (reposRes.ok) {
      const reposJson = (await reposRes.json()) as GitHubRepoApiItem[];
      recentRepos = reposJson
        .filter((r) => !r.fork)
        .slice(0, 3)
        .map((r) => ({
          name: r.name,
          url: r.html_url,
          language: r.language,
          pushedAt: r.pushed_at.slice(0, 10),
        }));
    }

    const ok = weeks.length > 0 || recentRepos.length > 0;
    return {
      ok,
      username,
      profileUrl,
      totalContributions,
      weeks,
      recentRepos,
    };
  } catch {
    return {
      ok: false,
      username,
      profileUrl,
      totalContributions: 0,
      weeks: [],
      recentRepos: [],
    };
  }
}
