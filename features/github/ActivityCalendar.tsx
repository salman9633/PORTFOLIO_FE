import { useEffect, useRef, useState } from "react";
import type { CalendarFeed } from "@/services/api";

const colors = ["bg-white/10", "bg-accent/25", "bg-accent/50", "bg-accent/75", "bg-accent"];
const day = 86400000;
const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });

export default function ActivityCalendar({ feed }: { feed: CalendarFeed }) {
  const [detail, setDetail] = useState("");
  const scroll = useRef<HTMLDivElement>(null);
  const calendar = feed.calendar;
  useEffect(() => {
    if (scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth;
    setDetail("");
  }, [calendar]);
  if (!calendar) return null;

  const end = Date.parse(feed.fetchedAt.slice(0, 10));
  const start = end - (364 + new Date(end).getUTCDay()) * day;
  const peak = Math.max(1, ...Object.values(calendar));
  return (
    <section aria-label="Daily contributions" className="mt-4 min-w-0">
      <div className="flex gap-2 text-xs text-muted">
        <div aria-hidden className="grid h-[164px] grid-rows-8 items-center">
          {["", "", "M", "", "W", "", "F", ""].map((label, i) => <span key={i}>{label}</span>)}
        </div>
        <div ref={scroll} tabIndex={0} role="region" aria-label="Weekly contribution grid. Scroll horizontally for earlier dates."
          className="min-w-0 flex-1 no-scrollbar overflow-x-auto pb-3">
          <div className="grid h-[164px] min-w-[1004px] grid-cols-[repeat(53,minmax(0,1fr))] gap-[3px]">
            {Array.from({length:53}, (_, week) => {
              const first = start + week * 7 * day;
              const last = new Date(Math.min(first + 6 * day, end));
              return (
                <div key={week} className="grid grid-rows-8 gap-[3px]">
                  <span>{last.getUTCDate() <= 7 && week < 52 ? month.format(last) : ""}</span>
                  {Array.from({length:7}, (_, i) => {
                    const time = first + i * day;
                    if (time > end) return null;
                    const date = new Date(time).toISOString().slice(0,10);
                    const count = calendar[date] ?? 0;
                    const label = date + " · " + count + (count === 1 ? " contribution" : " contributions");
                    return <button key={date} type="button" tabIndex={-1} title={label} aria-label={label}
                      onPointerEnter={() => setDetail(label)} onClick={() => setDetail(label)}
                      className={"rounded-[3px] hover:ring-1 hover:ring-white " + colors[Math.ceil(count * 4 / peak)]} />;
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <footer className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>{(feed.contributions ?? Object.values(calendar).reduce((sum, n) => sum + n, 0)).toLocaleString("en-US")} contributions in the past year</span>
        <span className="flex items-center gap-1">Less {colors.map(color => <span key={color} className={"size-3 rounded-sm " + color} />)} More</span>
      </footer>
      <p className="mt-2 text-xs text-muted">{detail || "Select a day to see its contribution count."}</p>
    </section>
  );
}
