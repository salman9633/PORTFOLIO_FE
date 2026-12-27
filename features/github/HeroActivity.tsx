"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { profile } from "@/lib/data";
import { experienceYears } from "@/lib/experience";
import { hasApi } from "@/services/api";
import { useActivity } from "./useActivity";

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: profile.timeZone, hour: "numeric", minute: "2-digit", hour12: true,
});

// Each row starts at its corresponding terminal in network.svg.
const terminals = [
  "wide:bottom-[60%] wide:left-[13%] wide:max-w-[53%]",
  "wide:bottom-[40%] wide:left-[2%] wide:max-w-[67%]",
  "wide:bottom-[20%] wide:left-[17%] wide:max-w-[54%]",
];

export default function HeroActivity() {
  const panel = useRef<HTMLDListElement>(null);
  const visible = useInView(panel);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState<Date>();
  const { activity, rows, isError } = useActivity();

  useEffect(() => {
    if (!visible) return;
    setNow(new Date());
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setTick(value => value + 1);
      setNow(new Date());
    }, 3000);
    return () => window.clearInterval(timer);
  }, [visible]);

  const facts: [string, string][] = [
    ["Learning", profile.learning],
    ["Exploring", profile.exploring],
    ["Primary stack", profile.primaryStack],
  ];
  if (now) {
    facts.push(["Years of experience", experienceYears(now) + "+"]);
    if (hasApi) {
      const status = activity?.stale || (activity && isError) ? "Cached"
        : isError ? "Offline" : activity ? "Online" : "Connecting";
      facts.push(["GitHub activity", status]);
    }
    facts.push(["Local time", clock.format(now)]);
    for (const [label, value] of rows) {
      if (value) facts.push([label === "Contributions (12 months)" ? "Contributions (12mo)" : label, value]);
    }
  }

  return (
    <dl ref={panel} aria-label="Developer activity" aria-live="off"
      className="mt-8 grid max-w-sm gap-3 font-mono text-xs wide:absolute wide:top-1/2 wide:-right-[5vw] wide:mt-0 wide:block wide:h-[clamp(200px,20.5vw,390px)] wide:w-[41vw] wide:max-w-none wide:-translate-y-1/2 wide:bg-[url('/network.svg')] wide:bg-size-[100%_100%] wide:bg-no-repeat wide:text-[clamp(11px,1vw,17px)]">
      {terminals.map((position, index) => {
        // Replace the oldest of the three visible entries on each tick.
        const slot = index + 3 * Math.floor((tick + 2 - index) / 3);
        const [label, value] = facts[slot % facts.length];
        return (
          <div key={index + label} className={position + " flex min-w-0 items-center gap-2 pb-1.5 whitespace-nowrap motion-safe:animate-type-readout max-wide:border-b max-wide:border-accent/25 wide:absolute wide:w-fit"}>
              <dt className="text-[.9em] tracking-[.065em] text-muted uppercase">{label}</dt>
              <dd className="flex min-w-0 items-center gap-1.5 font-bold text-ink">
                {label === "GitHub activity" && <span aria-hidden className={"size-1.5 shrink-0 rounded-full " + (value === "Online" ? "bg-emerald-400" : "bg-accent")}/>}
                <span className="truncate" title={value}>{value}</span>
                <span aria-hidden className="h-[1em] w-1 shrink-0 bg-accent motion-safe:animate-pulse"/>
              </dd>
          </div>
        );
      })}
    </dl>
  );
}
