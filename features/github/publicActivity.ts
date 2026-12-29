import type { CompanyFeed, PersonalFeed } from "@/services/api";
import { profile } from "@/lib/data";

export const github = new URL(profile.github).pathname.split("/")[1];
export const gitlab = new URL(profile.gitlab).pathname.split("/")[1];
export const hour = 3600000;
export type Entry<T> = { saved: number; value: T };
const memory = new Map<string, Entry<unknown>>();
let opening: Promise<IDBDatabase> | undefined;

// Storage is optional in private browsing. Never hold up the network on a blocked database.
function database() {
  return opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("portfolio-activity", 1);
    const timer = setTimeout(reject, 500);
    request.onupgradeneeded = () => request.result.createObjectStore("feeds");
    request.onerror = request.onblocked = () => reject();
    request.onsuccess = () => {
      clearTimeout(timer);
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

export async function lookup<T>(key: string): Promise<Entry<T> | undefined> {
  const cached = memory.get(key);
  if (cached && Date.now() - cached.saved < hour) return cached as Entry<T>;
  try {
    const db = await database();
    return await new Promise<Entry<T> | undefined>((resolve, reject) => {
      const request = db.transaction("feeds").objectStore("feeds").get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject();
    });
  } catch {
    return cached as Entry<T> | undefined;
  }
}

export function save<T>(key: string, value: T) {
  const entry = { value, saved: Date.now() };
  memory.set(key, entry);
  void database().then(db => {
    db.transaction("feeds", "readwrite").objectStore("feeds").put(entry, key);
  }).catch(() => { /* In-memory caching still works when storage is disabled. */ });
  return entry;
}

type PublicFields = Partial<PersonalFeed & CompanyFeed>;

// All browser requests are anonymous. Store only the displayed fields, never raw commit responses.
async function read(url: string) {
  const response = await fetch(url, {
    credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error("Public activity unavailable");
  return response.json();
}

const api = "https://api.github.com";
export const sources = {
  async account(): Promise<PublicFields> {
    const user = await read(api + "/users/" + github);
    if (user.login !== github || !Number.isInteger(user.public_repos)) throw Error();
    return { username: github, name: user.name, profileUrl: profile.github, avatarUrl: user.avatar_url, publicRepositories: user.public_repos };
  },
  async company(): Promise<PublicFields> {
    const users = await read("https://gitlab.com/api/v4/users?username=" + gitlab);
    const user = users.find((row: {username: string}) => row.username === gitlab);
    if (!user) throw Error();
    return { username: gitlab, name: user.name, profileUrl: profile.gitlab, avatarUrl: user.avatar_url };
  },
  async latest(): Promise<PublicFields> {
    const data = await read(api + "/search/commits?q=author:" + github + "+is:public&sort=committer-date&order=desc&per_page=1");
    const row = data.items?.[0];
    if (!row || row.repository.private !== false || !row.commit.committer.date) throw Error();
    return { lastCommit: row.commit.committer.date, activeRepo: row.repository.full_name };
  },
  async repositories(): Promise<PublicFields> {
    const votes = new Map<string, number>();
    let starsEarned = 0;
    for (let page = 1; page <= 10; page++) {
      const repos = await read(api + "/users/" + github + "/repos?type=owner&per_page=100&page=" + page);
      if (!Array.isArray(repos)) throw Error();
      for (const repo of repos) {
        if (repo.private) continue;
        starsEarned += repo.stargazers_count;
        if (repo.language && !repo.fork) votes.set(repo.language, (votes.get(repo.language) ?? 0) + 1);
      }
      if (repos.length < 100) {
        const topLanguage = [...votes].sort(([a,x],[b,y]) => y-x || a.localeCompare(b))[0]?.[0] ?? null;
        return { topLanguage, starsEarned };
      }
    }
    throw Error("Repository list incomplete");
  },
};

export type Source = keyof typeof sources;
const pending = new Map<Source, Promise<Entry<PublicFields>>>();

// Coalesce simultaneous mounts, including React development-mode remounts.
export function publicEntry(source: Source) {
  const active = pending.get(source);
  if (active) return active;
  const key = source + ":" + (source === "company" ? gitlab : github);
  const task = lookup<PublicFields>(key).then(async cached => {
    if (cached && Date.now() - cached.saved < hour) return cached;
    try {
      return save(key, await sources[source]());
    } catch (error) {
      if (cached && Date.now() - cached.saved < 7 * hour) return { ...cached, value: { ...cached.value, stale: true } };
      throw error;
    }
  }).finally(() => pending.delete(source));
  pending.set(source, task);
  return task;
}
