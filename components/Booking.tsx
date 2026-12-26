"use client";

import { motion } from "framer-motion";
import { rise } from "./SectionMotion";
import ActionIcon from "./ActionIcon";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/data";

const hintKey = "salman-booking-hint-seen";
const bookingUrl = profile.calendly + "?background_color=111218&text_color=f5f6fa&primary_color=ff4655";

type CalendlyWindow = Window & {
  Calendly?: { initInlineWidget: (options: { url: string; parentElement: HTMLElement }) => void };
};

export default function Booking() {
  const dialog = useRef<HTMLDialogElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [scheduled, setScheduled] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        if (localStorage.getItem(hintKey)) return;
        localStorage.setItem(hintKey, "1");
      } catch { /* Still show the tip if storage is disabled. */ }
      setShowHint(true);
    }, { threshold: 0.5 });
    observer.observe(trigger.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    function onBooking(event: MessageEvent) {
      if (event.origin !== "https://calendly.com" || event.data?.event !== "calendly.event_scheduled") return;
      const frame = widget.current?.querySelector("iframe");
      if (!frame || event.source !== frame.contentWindow || !dialog.current?.open) return;
      setScheduled(true);
      dialog.current.close();
    }
    window.addEventListener("message", onBooking);
    return () => window.removeEventListener("message", onBooking);
  }, [open]);

  function startBooking() {
    if (window.innerWidth < 320) {
      window.location.assign(profile.calendly);
      return;
    }
    setShowHint(false);
    setScheduled(false);
    setFailed(false);
    setOpen(true);
    dialog.current?.showModal();
  }

  function loadCalendar() {
    const parentElement = widget.current;
    if (!parentElement || parentElement.querySelector("iframe")) return;
    try {
      const calendly = (window as CalendlyWindow).Calendly;
      if (!calendly) return setFailed(true);
      calendly.initInlineWidget({ url: bookingUrl, parentElement });
    } catch {
      setFailed(true);
    }
  }

  return <>
    <motion.div variants={rise} className={`relative mt-6 flex items-center gap-4 ${showHint ? "mb-24 wide:mb-7" : "mb-7"}`}>
      <h2 className="text-[clamp(40px,5.5vw,105px)] leading-none font-bold tracking-[-.065em]">
        Let’s talk<span className="text-accent">.</span>
      </h2>
      <div className="wide:relative">
        <button ref={trigger} type="button" onClick={startBooking}
          aria-label="Book a 30-minute call" aria-haspopup="dialog" aria-controls="booking"
          aria-describedby={showHint ? "booking-tip" : undefined}
          className="group grid size-[clamp(44px,4.5vw,76px)] place-items-center rounded-full border border-accent text-accent hover:bg-accent hover:text-page motion-safe:hover:scale-105">
          <ActionIcon action="calendar" horizontal className="size-1/2"/>
        </button>
        {showHint && <div className="absolute top-full left-0 mt-3 flex w-max max-w-[88vw] animate-enter items-center gap-2 rounded-lg border border-accent/35 bg-[#191419] py-2 pr-1 pl-3 text-sm shadow-lg wide:top-1/2 wide:left-full wide:mt-0 wide:ml-4 wide:-translate-y-1/2 wide:after:absolute wide:after:top-1/2 wide:after:right-full wide:after:-translate-y-1/2 wide:after:border-6 wide:after:border-transparent wide:after:border-r-accent/50">
          <span id="booking-tip">Click the arrow to book a 30-minute call.</span>
          <button type="button" aria-label="Dismiss booking tip" className="size-8 shrink-0 text-xl" onClick={()=>setShowHint(false)}>×</button>
        </div>}
      </div>
    </motion.div>
    <div role="status" className="text-ink">
      {scheduled && <p>Meeting scheduled. Check your email for the invitation.</p>}
    </div>
    <dialog id="booking" ref={dialog} aria-labelledby="booking-title"
      onClose={() => { setOpen(false); trigger.current?.focus({preventScroll:true}); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      className="fixed inset-0 m-auto max-h-dvh w-full max-w-full overflow-hidden bg-[#111218] p-0 text-ink shadow-2xl open:animate-booking-pop backdrop:bg-black/65 compact:w-[96vw] compact:max-w-[640px] compact:rounded-xl compact:border compact:border-line wide:mr-[4vw] wide:w-[52vw] wide:max-w-[850px] wide:open:animate-booking-slide wide:backdrop:bg-black/35">
      <div className={`flex w-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ${failed ? "" : "h-dvh compact:h-[min(90dvh,780px)]"}`}>
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line py-1 pr-2 pl-4 compact:py-2">
          <h3 id="booking-title" className="font-semibold">Book a 30-minute call</h3>
          <button type="button" aria-label="Close scheduler" onClick={()=>dialog.current?.close()}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-2xl leading-none hover:border-accent">×</button>
        </div>
        {open && <>
          {failed ? <p role="alert" className="p-4 text-muted">The calendar couldn’t load. Use the Calendly link below.</p> :
            <div className="relative min-h-0 w-full flex-1 overflow-hidden">
              <div ref={widget} className="booking-frame" />
            </div>}
          <Script src="https://assets.calendly.com/assets/external/widget.js"
            onReady={loadCalendar} onError={()=>setFailed(true)} />
        </>}
        <a href={profile.calendly} target="_blank" rel="noopener noreferrer"
          className="shrink-0 self-center p-3 text-sm text-accent hover:underline">Open Calendly in a new tab ↗</a>
      </div>
    </dialog>
  </>;
}
