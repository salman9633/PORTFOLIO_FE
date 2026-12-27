import { experience, profile } from "./data";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const calendar = new Intl.DateTimeFormat("en-US", {
  timeZone: profile.timeZone, year: "numeric", month: "short",
});

function monthIndex(date: string) {
  const [month, year] = date.split(" ");
  const index = months.indexOf(month);
  return index < 0 ? NaN : Number(year) * 12 + index;
}

export function experienceYears(now: Date, roles = experience) {
  const current = monthIndex(calendar.format(now));
  const worked = new Set<number>();
  for (const { period } of roles) {
    const [start, end] = period.split(" – ");
    if (!start || !end) continue;
    // Include the last month of completed roles, exclude the current partial month.
    const limit = end === "Present" ? current : Math.min(current, monthIndex(end) + 1);
    for (let month = monthIndex(start); month < limit; month++) worked.add(month);
  }
  return Math.floor(worked.size / 6) / 2;
}
