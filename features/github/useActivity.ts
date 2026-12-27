import { githubCacheSeconds, hasApi, useGetGithubActivityQuery } from "@/services/api";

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
  const { data: activity, error, isError } = useGetGithubActivityQuery(undefined, {
    skip: !hasApi,
    refetchOnMountOrArgChange: githubCacheSeconds,
    pollingInterval: githubCacheSeconds * 1000,
    skipPollingIfUnfocused: true,
    refetchOnReconnect: true,
  });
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
  return { activity, error, isError, rows };
}
