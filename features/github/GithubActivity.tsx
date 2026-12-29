"use client";

import { useState } from "react";
import { apiError, hasApi, type CompanyFeed } from "@/services/api";
import { profile } from "@/lib/data";
import ActivityCalendar from "./ActivityCalendar";
import { personalRows, useActivity } from "./useActivity";

type Row = [string, string | number | null | undefined];

function companyRows(feed: CompanyFeed): Row[] {
  return [
    ["Last contribution", feed.lastContributionDate && new Date(feed.lastContributionDate).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })],
    ["Member projects", feed.memberProjects],
    ...(feed.topLanguage?.trim() ? [["Top language", feed.topLanguage] as Row] : []),
    ["Merge requests opened", feed.mergeRequestsCreated],
    ["Merge requests merged", feed.mergeRequestsMerged],
    ["Contributions (12 months)", feed.contributions],
    ["Contributions this year", feed.currentYearContributions],
  ];
}

function highlights(calendar: Record<string, number>): Row[] {
  const months: Record<string, number> = {};
  let days = 0;
  let peak = 0;
  for (const [date, count] of Object.entries(calendar)) {
    if (count <= 0) continue;
    days++;
    peak = Math.max(peak, count);
    const key = date.slice(0, 7);
    months[key] = (months[key] ?? 0) + count;
  }
  const best = Object.keys(months).sort((a, b) => months[b] - months[a] || b.localeCompare(a))[0];
  return [
    ["Active days", days],
    ["Most contributions in a day", peak],
    ["Most active month", best ? new Date(best + "-01").toLocaleDateString("en-US", {
      month: "long", year: "numeric", timeZone: "UTC",
    }) : "No activity"],
  ];
}

export default function GithubActivity() {
  const { activity, error, isError } = useActivity();
  const [companySelected, setCompanySelected] = useState(false);
  const [expanded, setExpanded] = useState(false);
  if (!hasApi) return null;

  const personal = activity?.personal === null ? undefined : activity?.personal ?? activity;
  const company = companySelected ? activity?.company : null;
  const feed = companySelected ? company : personal;
  const rows = company ? companyRows(company) : personalRows(personal);
  const repo = personal?.activeRepo;
  return (
    <aside aria-label="Git Activity" className="mt-9 min-w-0 rounded-xl border border-line bg-white/[.02] p-4 compact:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-xl font-bold">Git Activity</h3>
        <div role="group" aria-label="Activity account" className="flex rounded-lg border border-line bg-black/20 p-1">
          {["Personal", "Company"].map((label, index) => (
            <button key={label} type="button" aria-pressed={companySelected === (index === 1)}
              disabled={index === 1 && !activity?.company}
              onClick={() => setCompanySelected(index === 1)}
              className="rounded-md px-4 py-2 text-sm font-semibold text-muted transition-colors hover:text-ink disabled:opacity-40 aria-pressed:bg-accent/15 aria-pressed:text-accent">
              {label}
            </button>
          ))}
        </div>
      </header>
      {feed ? <>
        <div className="mt-4 flex items-center gap-3">
          <a href={feed.profileUrl || profile.github} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 font-semibold transition-colors hover:text-accent">
            {feed.avatarUrl && <img src={feed.avatarUrl} alt="" width={44} height={44}
              className="size-11 rounded-full border border-line object-cover" />}
            @{feed.username}
          </a>
          <span className="text-xs text-muted">{company ? "GitLab" : "GitHub"}{feed.stale && " (cached)"}</span>
        </div>
        <dl className="mt-3 grid gap-x-7 compact:grid-cols-2 wide:grid-cols-3">
          {rows.map(([label, value]) => (
            <div key={label} className="flex min-w-0 items-center gap-2 border-b border-line py-3 text-sm">
              <dt className="text-muted">{label}</dt>
              <span aria-hidden className="h-px min-w-2 flex-1 bg-line after:block after:size-1.5 after:-translate-y-0.5 after:rounded-full after:bg-accent" />
              <dd className="min-w-0 text-right font-mono text-ink [overflow-wrap:anywhere]">
                {label === "Active repo" && repo ? <a className="hover:text-accent hover:underline"
                  target="_blank" rel="noopener noreferrer" href={"https://github.com/" + repo}>{value}</a> : value ?? "Unavailable"}
              </dd>
            </div>
          ))}
        </dl>
        {feed.calendar && <>
          <dl aria-label="Past 12 months" className="my-5 grid gap-3 rounded-lg bg-white/[.035] p-4 sm:grid-cols-3">
            {highlights(feed.calendar).map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-2 sm:flex-col sm:items-start">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-right font-semibold sm:text-lg">{value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" aria-expanded={expanded} aria-controls="contribution-calendar"
            onClick={() => setExpanded(!expanded)}
            className="flex w-full items-center justify-between gap-2 py-2 text-sm font-semibold transition-colors hover:text-accent">
            Contribution calendar
            <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"
              className={`size-5 text-accent motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`}>
              <path d="m5 7 5 5 5-5" />
            </svg>
          </button>
          <div id="contribution-calendar" hidden={!expanded}>
            {expanded && <ActivityCalendar key={feed.profileUrl} feed={feed} />}
          </div>
        </>}
      </> : <p className="mt-3 text-sm text-muted">{isError ? apiError(error, "Activity temporarily unavailable.").message :
        !activity || activity.refreshing ? "Loading activity..." : companySelected ? "Company activity unavailable." : "Personal activity unavailable."}</p>}
    </aside>
  );
}
