"use client";
import { profile } from "@/lib/data";
import { hasApi, apiError } from "@/services/api";
import { useActivity } from "./useActivity";

export default function GithubActivity() {
  const { activity, rows, error, isError } = useActivity();
  if (!hasApi) return null;
  const repo = activity?.activeRepo;
  return (
    <aside aria-label="GitHub activity" className="mt-9 border-t border-line pt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold">GitHub activity</h3>
        <a href={profile.github} className="font-mono text-sm text-accent hover:underline">
          {activity?.stale && "Cached / "}View GitHub <span aria-hidden={true}>↗</span>
        </a>
      </div>
      {activity ? (
        <dl className="mt-3 grid gap-x-8 compact:grid-cols-2 wide:grid-cols-3">
          {rows.map(([label,value]) => (
            <div key={label} className="flex min-w-0 items-center gap-3 border-b border-line py-3 text-sm">
              <dt className="shrink-0 text-muted">{label}</dt>
              <span aria-hidden className="h-px min-w-2 flex-1 bg-line after:block after:size-1.5 after:-translate-y-0.5 after:rounded-full after:bg-accent" />
              <dd className="min-w-0 break-words text-right font-mono text-ink">
                {label === "Active repo" && repo ? <a className="hover:text-accent" href={"https://github.com/" + repo}>{value}</a> : value || "Unavailable"}
              </dd>
            </div>
          ))}
        </dl>
      ) : <div className="mt-3 text-sm text-muted">{isError ? apiError(error, "Activity temporarily unavailable.").message : "Loading activity..."}</div>}
    </aside>
  );
}
