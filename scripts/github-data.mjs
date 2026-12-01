const GITHUB_API = "https://api.github.com";
const GITHUB_GRAPHQL = "https://api.github.com/graphql";

const LANGUAGE_COLORS = {
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Python: "#3572A5",
  Blade: "#F7523F",
  PHP: "#4F5D95",
  Vue: "#41B883",
  Dart: "#00B4AB",
  HTML: "#E34C26",
  CSS: "#563D7C",
  "Jupyter Notebook": "#DA5B0B",
  "C++": "#F34B7D",
  Dockerfile: "#384D54",
  Shell: "#89E051",
  Go: "#00ADD8",
  Rust: "#DEA584",
  Java: "#B07219",
  Svelte: "#FF3E00",
};

export function getLangColor(lang) {
  return LANGUAGE_COLORS[lang] || "#8B949E";
}

function makeHeaders(token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "denisptra-profile-generator",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchJson(url, token) {
  const res = await fetch(url, { headers: makeHeaders(token) });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GitHub REST ${res.status} for ${url}: ${text.slice(0, 160)}`);
  }
  return res.json();
}

async function fetchGraphQL(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        bio
        location
        createdAt
        followers { totalCount }
        following { totalCount }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalPullRequestReviewContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
                weekday
              }
            }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            forkCount
            pushedAt
            updatedAt
            isPrivate
            primaryLanguage { name color }
            languages(first: 8, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch(GITHUB_GRAPHQL, {
    method: "POST",
    headers: {
      ...makeHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL ${res.status}`);
  }
  const payload = await res.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${payload.errors[0].message}`);
  }
  return payload.data?.user || null;
}

function computeStreaks(weeks) {
  const days = weeks
    .flatMap((w) => w.contributionDays || [])
    .sort((a, b) => a.date.localeCompare(b.date));

  let longest = 0;
  let running = 0;
  let activeDays = 0;

  for (const d of days) {
    if (d.contributionCount > 0) {
      running += 1;
      activeDays += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  let current = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const d = days[i];
    if (i === days.length - 1 && d.contributionCount === 0) {
      // Today might still be in progress; allow checking up to yesterday.
      continue;
    }
    if (d.contributionCount > 0) {
      current += 1;
    } else {
      break;
    }
  }

  return { currentStreak: current, longestStreak: longest, activeDays, days };
}

export function formatRelativeTime(isoDate) {
  if (!isoDate) return "recently";
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

function computeCodingWindow(events) {
  const hours = [];
  for (const ev of events) {
    if (!ev.created_at) continue;
    // Shift UTC to UTC+7 (WIB, Indonesia) for accurate local coding rhythm
    const utcHour = new Date(ev.created_at).getUTCHours();
    const localHour = (utcHour + 7) % 24;
    hours.push(localHour);
  }
  if (hours.length === 0) {
    return { label: "Builder Mode", badge: "Flexible Hours", icon: "spark" };
  }
  const buckets = { night: 0, morning: 0, afternoon: 0, evening: 0 };
  for (const h of hours) {
    if (h >= 0 && h < 6) buckets.night += 1;
    else if (h >= 6 && h < 12) buckets.morning += 1;
    else if (h >= 12 && h < 18) buckets.afternoon += 1;
    else buckets.evening += 1;
  }
  const top = Object.entries(buckets).sort((a, b) => b[1] - a[1])[0][0];
  if (top === "night") return { label: "Night Owl", badge: "00:00 - 06:00 WIB", icon: "moon" };
  if (top === "morning") return { label: "Early Bird", badge: "06:00 - 12:00 WIB", icon: "sun" };
  if (top === "afternoon") return { label: "Daylight Shipper", badge: "12:00 - 18:00 WIB", icon: "sun" };
  return { label: "Evening Coder", badge: "18:00 - 24:00 WIB", icon: "moon" };
}

function computeTier(value, thresholds) {
  // thresholds: [bronze, silver, gold, mythic]
  if (value >= thresholds[3]) return { tier: "MYTHIC", level: 4, next: thresholds[3], pct: 100 };
  if (value >= thresholds[2]) return { tier: "GOLD", level: 3, next: thresholds[3], pct: Math.round((value / thresholds[3]) * 100) };
  if (value >= thresholds[1]) return { tier: "SILVER", level: 2, next: thresholds[2], pct: Math.round((value / thresholds[2]) * 100) };
  if (value >= thresholds[0]) return { tier: "BRONZE", level: 1, next: thresholds[1], pct: Math.round((value / thresholds[1]) * 100) };
  return { tier: "STARTER", level: 0, next: thresholds[0], pct: Math.min(95, Math.max(8, Math.round((value / thresholds[0]) * 100))) };
}

function buildAchievements(summary) {
  const repoTier = computeTier(summary.publicRepos, [5, 12, 20, 35]);
  const polyTier = computeTier(summary.languageCount, [3, 5, 8, 12]);
  const commitMetric = summary.hasGraphQL ? summary.totalContributions : summary.recentPushCommits;
  const commitThresholds = summary.hasGraphQL ? [50, 200, 500, 1000] : [10, 25, 50, 100];
  const commitTier = computeTier(commitMetric, commitThresholds);

  const streakMetric = summary.hasGraphQL ? summary.longestStreak : summary.activePushDays;
  const streakTier = computeTier(streakMetric, [3, 7, 14, 30]);

  const tenureYears = Math.max(1, Math.floor((Date.now() - new Date(summary.createdAt).getTime()) / (365.25 * 24 * 3600 * 1000)));
  const tenureTier = computeTier(tenureYears, [1, 2, 3, 5]);

  const communityScore = summary.followers + summary.totalStars + summary.totalForks + summary.totalPRs;
  const communityTier = computeTier(communityScore, [2, 8, 25, 60]);

  const fmtProgress = (val, tierObj) =>
    tierObj.tier === "MYTHIC" ? `${val} (MAX)` : `${val}/${tierObj.next}`;

  return [
    {
      id: "architect",
      title: "Repo Architect",
      subtitle: `${summary.publicRepos} public repos`,
      progressText: fmtProgress(summary.publicRepos, repoTier),
      icon: "layers",
      ...repoTier,
    },
    {
      id: "polyglot",
      title: "Polyglot Stack",
      subtitle: `${summary.languageCount} languages used`,
      progressText: fmtProgress(summary.languageCount, polyTier),
      icon: "code",
      ...polyTier,
    },
    {
      id: "shipper",
      title: summary.hasGraphQL ? "Commit Runner" : "Active Shipper",
      subtitle: summary.hasGraphQL
        ? `${summary.totalContributions} contribs (1y)`
        : `${summary.recentPushCommits} recent commits`,
      progressText: fmtProgress(commitMetric, commitTier),
      icon: "flame",
      ...commitTier,
    },
    {
      id: "streak",
      title: "Consistency",
      subtitle: summary.hasGraphQL
        ? `${summary.longestStreak}d best streak`
        : `${summary.activePushDays} active days`,
      progressText:
        streakTier.tier === "MYTHIC"
          ? `${streakMetric}d (MAX)`
          : `${streakMetric}/${streakTier.next}d`,
      icon: "bolt",
      ...streakTier,
    },
    {
      id: "veteran",
      title: "GitHub Veteran",
      subtitle: `${tenureYears}y building`,
      progressText:
        tenureTier.tier === "MYTHIC"
          ? `${tenureYears}y (MAX)`
          : `${tenureYears}/${tenureTier.next}y`,
      icon: "shield",
      ...tenureTier,
    },
    {
      id: "persona",
      title: summary.codingWindow.label,
      subtitle: summary.codingWindow.badge,
      progressText: `${summary.followers} followers`,
      icon: summary.codingWindow.icon,
      tier: communityTier.level >= 2 ? "GOLD" : "SILVER",
      level: Math.max(2, communityTier.level),
      pct: Math.max(70, communityTier.pct),
    },
  ];
}

export async function collectGitHubData(config) {
  const username =
    process.env.GITHUB_USERNAME ||
    process.env.GITHUB_REPOSITORY_OWNER ||
    config.username;
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";

  let gqlUser = null;
  if (token) {
    try {
      gqlUser = await fetchGraphQL(username, token);
    } catch (err) {
      console.warn(`GraphQL unavailable, falling back to REST: ${err.message}`);
    }
  }

  const [restUser, restRepos, restEvents] = await Promise.all([
    fetchJson(`${GITHUB_API}/users/${username}`, token),
    fetchJson(`${GITHUB_API}/users/${username}/repos?per_page=100&sort=pushed`, token),
    fetchJson(`${GITHUB_API}/users/${username}/events/public?per_page=100`, token).catch(() => []),
  ]);

  const excludeSet = new Set((config.excludeRepos || []).map((r) => r.toLowerCase()));
  const ownRepos = (restRepos || []).filter((r) => !r.fork);

  // Aggregate language bytes
  const langBytes = new Map();
  if (gqlUser?.repositories?.nodes?.length) {
    for (const repo of gqlUser.repositories.nodes) {
      for (const edge of repo.languages?.edges || []) {
        const name = edge.node?.name;
        if (!name) continue;
        langBytes.set(name, (langBytes.get(name) || 0) + (edge.size || 0));
      }
    }
  } else {
    // Unauthenticated fallback: fetch exact language bytes for top 10 most recently pushed non-fork repos
    const topForLang = ownRepos.slice(0, 10);
    const langResults = await Promise.all(
      topForLang.map((r) =>
        fetchJson(`${GITHUB_API}/repos/${username}/${r.name}/languages`, token).catch(() => null)
      )
    );
    langResults.forEach((obj, idx) => {
      if (obj && Object.keys(obj).length > 0) {
        for (const [lang, bytes] of Object.entries(obj)) {
          langBytes.set(lang, (langBytes.get(lang) || 0) + bytes);
        }
      } else if (topForLang[idx].language) {
        const fallbackLang = topForLang[idx].language;
        langBytes.set(fallbackLang, (langBytes.get(fallbackLang) || 0) + 10000);
      }
    });
    // Include remaining repos by count weight so all 22 repos' languages are represented
    for (const r of ownRepos.slice(10)) {
      if (r.language) {
        langBytes.set(r.language, (langBytes.get(r.language) || 0) + 4000);
      }
    }
  }

  const totalBytes = Array.from(langBytes.values()).reduce((a, b) => a + b, 0) || 1;
  const languages = Array.from(langBytes.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Number(((bytes / totalBytes) * 100).toFixed(1)),
      color: getLangColor(name),
    }));

  // Total stars & forks across repos
  const totalStars = ownRepos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
  const totalForks = ownRepos.reduce((acc, r) => acc + (r.forks_count || 0), 0);

  // Recent push metrics from public events (fallback to repo push dates if events API is rate-limited locally)
  const pushEvents = (restEvents || []).filter((e) => e.type === "PushEvent");
  const repoActiveDays = new Set(
    ownRepos.map((r) => (r.pushed_at || r.updated_at || "").slice(0, 10)).filter(Boolean)
  ).size;
  const recentPushCommits =
    pushEvents.length > 0
      ? pushEvents.reduce((sum, e) => sum + (e.payload?.size || e.payload?.commits?.length || 1), 0)
      : ownRepos.length;
  const activePushDays =
    pushEvents.length > 0
      ? new Set(pushEvents.map((e) => (e.created_at || "").slice(0, 10)).filter(Boolean)).size
      : repoActiveDays;

  const candidates = ownRepos.filter((r) => !excludeSet.has(r.name.toLowerCase()));
  const latestPush = pushEvents.find((e) => {
    const rName = (e.repo?.name || "").split("/").pop()?.toLowerCase();
    return rName && !excludeSet.has(rName);
  });
  const eventRepoShort = latestPush?.repo?.name?.includes("/")
    ? latestPush.repo.name.split("/")[1]
    : latestPush?.repo?.name;
  const eventPushAt = latestPush?.created_at || "";
  const repoTop = candidates[0] || ownRepos[0];
  const repoPushAt = repoTop?.pushed_at || repoTop?.updated_at || "";

  const useRepoTop =
    repoPushAt && (!eventPushAt || new Date(repoPushAt) >= new Date(eventPushAt));
  const latestRepoShort = useRepoTop
    ? repoTop.name
    : eventRepoShort || repoTop?.name || username;
  const latestPushAt = useRepoTop
    ? repoPushAt
    : eventPushAt || restUser.updated_at;

  // Featured / recent repos selection (flexible based on config.pinnedRepos or auto-sorted)
  let featuredRepos = [];
  if (Array.isArray(config.pinnedRepos) && config.pinnedRepos.length > 0) {
    const byName = new Map(candidates.map((r) => [r.name.toLowerCase(), r]));
    featuredRepos = config.pinnedRepos
      .map((name) => byName.get(name.toLowerCase()))
      .filter(Boolean);
  }
  if (featuredRepos.length < (config.maxRecentRepos || 4)) {
    const picked = new Set(featuredRepos.map((r) => r.name.toLowerCase()));
    const remaining = candidates
      .filter((r) => !picked.has(r.name.toLowerCase()))
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count;
        }
        return new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at);
      });
    featuredRepos = [...featuredRepos, ...remaining].slice(0, config.maxRecentRepos || 4);
  }

  // GraphQL contribution metrics
  let hasGraphQL = false;
  let totalContributions = 0;
  let totalCommits = 0;
  let totalPRs = 0;
  let totalIssues = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let activeDays = activePushDays;
  let recentWeeks = [];

  if (gqlUser?.contributionsCollection) {
    hasGraphQL = true;
    const cc = gqlUser.contributionsCollection;
    totalCommits = (cc.totalCommitContributions || 0) + (cc.restrictedContributionsCount || 0);
    totalPRs = cc.totalPullRequestContributions || 0;
    totalIssues = cc.totalIssueContributions || 0;
    totalContributions = cc.contributionCalendar?.totalContributions || totalCommits;
    const weeks = cc.contributionCalendar?.weeks || [];
    const streakInfo = computeStreaks(weeks);
    currentStreak = streakInfo.currentStreak;
    longestStreak = streakInfo.longestStreak;
    activeDays = streakInfo.activeDays;
    recentWeeks = weeks.slice(-34);
  } else {
    // Build a 34-week activity matrix from repo pushed_at + recent push events so the playground turf spans the full stage
    const dayCounts = new Map();
    for (const ev of pushEvents) {
      const day = (ev.created_at || "").slice(0, 10);
      if (day) {
        dayCounts.set(day, (dayCounts.get(day) || 0) + (ev.payload?.size || 1));
      }
    }
    for (const r of ownRepos) {
      const day = (r.pushed_at || r.updated_at || "").slice(0, 10);
      if (day) {
        dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
      }
    }
    const today = new Date();
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - 34 * 7 + 1);
    for (let w = 0; w < 34; w += 1) {
      const contributionDays = [];
      for (let d = 0; d < 7; d += 1) {
        const cur = new Date(start);
        cur.setUTCDate(start.getUTCDate() + w * 7 + d);
        const key = cur.toISOString().slice(0, 10);
        contributionDays.push({
          date: key,
          contributionCount: dayCounts.get(key) || 0,
          weekday: cur.getUTCDay(),
        });
      }
      recentWeeks.push({ contributionDays });
    }
  }

  const codingWindow = computeCodingWindow(restEvents || []);

  const summary = {
    username,
    displayName: config.displayName || restUser.name || username,
    bio: config.bio || restUser.bio || "Full-Stack Developer",
    location: config.location || restUser.location || "Earth",
    role: config.role || "Developer",
    currently: config.currently || `Working on ${latestRepoShort}`,
    publicRepos: restUser.public_repos || ownRepos.length,
    followers: restUser.followers || 0,
    following: restUser.following || 0,
    createdAt: restUser.created_at || "2024-01-01T00:00:00Z",
    totalStars,
    totalForks,
    languages,
    languageCount: languages.length,
    featuredRepos: featuredRepos.map((r) => ({
      name: r.name,
      description: r.description || `${r.language || "Code"} project · updated ${formatRelativeTime(r.pushed_at || r.updated_at)}`,
      language: r.language || "Other",
      languageColor: getLangColor(r.language),
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      url: r.html_url,
      updatedRelative: formatRelativeTime(r.pushed_at || r.updated_at),
    })),
    latestRepoShort,
    latestPushRelative: formatRelativeTime(latestPushAt),
    hasGraphQL,
    totalContributions,
    totalCommits,
    totalPRs,
    totalIssues,
    currentStreak,
    longestStreak,
    activeDays,
    recentPushCommits,
    activePushDays,
    recentWeeks,
    codingWindow,
    generatedAt: new Date().toISOString().slice(0, 10),
  };

  summary.achievements = buildAchievements(summary);
  return summary;
}
