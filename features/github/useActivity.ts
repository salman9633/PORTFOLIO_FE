import { useEffect, useState } from "react";
import { type Activity, type PersonalFeed, type CompanyFeed, hasApi, useLazyGetGithubActivityQuery } from "@/services/api";
import { profile } from "@/lib/data";
import { github, gitlab, hour, lookup, publicEntry, save, sources, type Source } from "./publicActivity";

type Parts = Partial<Record<Source, Awaited<ReturnType<typeof publicEntry>>["value"]>>;
const sourceNames = Object.keys(sources) as Source[];
const backendKey = ["summary", github, gitlab, process.env.NEXT_PUBLIC_API_URL].join(":");

// Public sources settle independently so a slow GitLab request never blocks GitHub.
function usePublicStats() {
  const [parts, setParts] = useState<Parts>({});
  useEffect(() => {
    let stopped = false;
    const timers = new Map<Source, number>();
    async function refresh(key: Source) {
      let wait = 60000;
      try {
        const entry = await publicEntry(key);
        if (stopped) return;
        setParts(old => ({ ...old, [key]: entry.value }));
        wait = entry.value.stale ? 60000 : Math.max(1, entry.saved + hour - Date.now());
      } catch {
        // Use the server's values if a browser request is blocked or rate limited.
      }
      if (!stopped) timers.set(key, window.setTimeout(() => void refresh(key), wait));
    }
    sourceNames.forEach(key => void refresh(key));
    return () => {
      stopped = true;
      timers.forEach(timer => window.clearTimeout(timer));
    };
  }, []);
  return parts;
}

// Calendar totals and authenticated aggregates are available only through the backend.
function useSummary() {
  const [request] = useLazyGetGithubActivityQuery();
  const [summary, setSummary] = useState<Activity>();
  useEffect(() => {
    if (!hasApi) return;
    let stopped = false;
    let timer: number;
    async function refresh() {
      const cached = await lookup<Activity>(backendKey);
      if (stopped) return;
      const remaining = cached ? cached.saved + hour - Date.now() : 0;
      if (cached && remaining > 0) {
        setSummary(cached.value);
        timer = window.setTimeout(refresh, remaining);
        return;
      }
      const fallback = cached && remaining > -6 * hour ? cached.value : undefined;
      setSummary(fallback ? { ...fallback, stale: true } : undefined);
      let wait = 60000;
      try {
        const next = await request(undefined).unwrap();
        if (stopped) return;
        if (next.personal || next.company || next.username) {
          // A partial refresh must not erase an available calendar from the other provider.
          setSummary({
            ...next,
            personal: next.personal ?? (fallback?.personal ? { ...fallback.personal, stale: true } : undefined),
            company: next.company ?? (fallback?.company ? { ...fallback.company, stale: true } : undefined),
          });
          if (!next.refreshing && next.personal && next.company &&
              next.personal.contributions != null && next.company.contributions != null &&
              !next.personal.stale && !next.company.stale) {
            save(backendKey, next);
            wait = hour;
          }
        }
        if (next.refreshing) wait = 3000;
      } catch {
        // Keep the previous summary visible when Render is unavailable.
      }
      if (!stopped) timer = window.setTimeout(refresh, wait);
    }
    void refresh();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [request]);
  return summary;
}

const numbers = new Intl.NumberFormat("en-US");
const relative = new Intl.RelativeTimeFormat("en");

function elapsed(date: string) {
  const minutes = Math.floor((Date.now() - Date.parse(date)) / 60000);
  if (!Number.isFinite(minutes)) return null;
  if (minutes < 1) return "Just now";
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), "hour");
  return relative.format(-Math.floor(minutes / 1440), "day");
}

export function useActivity() {
  const parts = usePublicStats();
  const summary = useSummary();
  const existing = summary?.personal ?? (summary?.username ? summary : undefined);
  const base = {
    calendar: null, fetchedAt: "", contributions: null, currentYearContributions: null,
  };
  const personal: PersonalFeed = {
    ...base, username: github, profileUrl: profile.github, name: profile.name,
    activeRepo: null, lastCommit: null, starsEarned: null, totalContributions: null,
    topLanguage: null, publicRepositories: null,
    ...existing, ...parts.account, ...parts.latest, ...parts.repositories,
    stale: Boolean(existing?.stale || summary?.stale || parts.account?.stale || parts.latest?.stale || parts.repositories?.stale),
  };
  const company: CompanyFeed = {
    ...base, username: gitlab, profileUrl: profile.gitlab,
    lastContributionDate: null, memberProjects: null, mergeRequestsCreated: null, mergeRequestsMerged: null,
    ...summary?.company, ...parts.company,
    stale: Boolean(summary?.stale || summary?.company?.stale || parts.company?.stale),
  };
  return { activity: { personal, company }, rows: personalRows(personal) };
}

export function personalRows(activity?: PersonalFeed) {
  const count = (value?: number | null) => value == null ? null : numbers.format(value);
  const rows: [string, string | null | undefined][] = [
    ["Last commit", activity?.lastCommit && elapsed(activity.lastCommit)],
    ["Active repo", activity?.activeRepo?.replace(activity.username + "/", "")],
    ["Top language", activity?.topLanguage],
    ["Public repositories", count(activity?.publicRepositories)],
    ["Contributions (12 months)", count(activity?.contributions)],
    ["Contributions this year", count(activity?.currentYearContributions)],
    ["Total contributions", count(activity?.totalContributions)],
  ];
  if (activity?.starsEarned != null && activity.starsEarned > 15) {
    rows.push(["Stars earned", count(activity.starsEarned)]);
  }
  return rows;
}
