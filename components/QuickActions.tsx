"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { profile, sections } from "@/lib/data";
import { rise } from "./SectionMotion";

const card = "/Salman-Faris.vcf";
const tool = "inline-flex min-h-10 items-center gap-2 rounded-md border border-line px-3 text-sm hover:border-accent";

export function Availability() {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className="flex items-center gap-2 text-ink">
        <span aria-hidden="true" className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d39966]"/>
        {profile.availability}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <svg aria-hidden="true" className="size-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
          <circle cx="12" cy="10" r="2.75"/>
        </svg>
        {profile.location} · {profile.workPreference}
      </span>
    </div>
  );
}

function useCopyEmail() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(()=>setStatus(""), 3500);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("Email copied");
    } catch {
      setStatus("Copy manually: " + profile.email);
    }
  }
  return { copy, status };
}

export function ContactTools() {
  const [time, setTime] = useState("");
  const { copy, status } = useCopyEmail();
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-IN", {
      timeZone: profile.timeZone, hour: "numeric", minute: "2-digit", hour12: true,
    });
    const update = () => setTime(format.format(new Date()));
    update();
    const timer = window.setInterval(update, 10000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <motion.div variants={rise} className="mt-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={tool} onClick={copy}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/>
          </svg>Copy email
        </button>
        <a href={card} download className={tool}>Save contact ↓</a>
        <button className={tool} onClick={()=>window.dispatchEvent(new Event("portfolio:commands"))}>
          Quick actions <kbd className="hidden font-mono text-xs text-muted compact:inline">Ctrl K</kbd>
        </button>
      </div>
      <div className="mt-4 font-mono text-xs text-muted">Local time in India · {time} IST</div>
      <div role="status" className="mt-1 text-sm select-all">{status}</div>
    </motion.div>
  );
}

const commands = [
  ...sections.map(s=>({label:"Go to "+s.label, href:"#"+s.id})),
  {label:"Copy email", href:"copy"},
  {label:"Download résumé", href:"/Salman-Faris-Resume.pdf"},
  {label:"Save contact card", href:card},
  {label:"Book a 30-minute call", href:profile.calendly},
  {label:"Open GitHub", href:profile.github},
  {label:"Open LinkedIn", href:profile.linkedin},
];

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

export function CommandPalette() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query,setQuery] = useState("");
  const [index,setIndex] = useState(0);
  const { copy, status } = useCopyEmail();
  const term = normalize(query);
  const items = commands.filter(command => normalize(command.label).includes(term));
  useEffect(()=>{
    function open() {
      if (document.querySelector("dialog[open]")) return;
      setIndex(0);
      setQuery("");
      dialog.current?.showModal();
      input.current?.focus();
    }
    function shortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" || event.repeat) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else open();
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("portfolio:commands", open);
    return ()=>{
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("portfolio:commands", open);
    };
  },[]);
  useEffect(()=>{
    if (dialog.current?.open) document.getElementById("action-"+index)?.scrollIntoView({block:"nearest",behavior:"instant"});
  },[query,index]);
  return (
    <dialog ref={dialog} aria-label="Quick actions" className="fixed inset-0 m-auto w-[92vw] max-w-lg rounded-xl border border-line bg-[#111218] text-ink shadow-2xl open:animate-booking-pop backdrop:bg-black/70"
      onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close()}}>
      <div className="p-3">
        <div className="flex items-center gap-2 border-b border-line pb-2">
          <input ref={input} role="combobox" aria-expanded="true" aria-controls="commands" aria-label="Search actions" aria-activedescendant={items.length ? "action-"+index : undefined}
            className="min-w-0 flex-1 p-2" placeholder="Search sections and actions…" value={query}
            onChange={e=>{setQuery(e.target.value);setIndex(0)}}
            onKeyDown={e=>{
              if (!items.length) return;
              if (e.key==="Enter") {e.preventDefault();document.getElementById("action-"+index)?.click()}
              if (e.key==="ArrowDown" || e.key==="ArrowUp") {
                e.preventDefault();
                setIndex((index+(e.key==="ArrowDown"?1:-1)+items.length)%items.length);
              }
            }}/>
          <button aria-label="Close quick actions" onClick={()=>dialog.current?.close()} className="size-10 text-xl">×</button>
        </div>
        <div role="listbox" id="commands" aria-label="Actions" className="mt-2 max-h-[50dvh] overflow-auto overscroll-contain">
          {items.map(({href,label},i)=>(
            <a key={href} id={"action-"+i} role="option" aria-selected={index===i} tabIndex={-1}
              href={href==="copy" ? "#contact" : href} download={href.startsWith("/")}
              target={href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer"
              onClick={e=>{
                if(href==="copy"){e.preventDefault();copy();return}
                dialog.current?.close();
              }}
              className="flex justify-between rounded-md px-3 py-2.5 text-sm hover:bg-white/5 aria-selected:bg-accent/15 aria-selected:text-ink">
              {label}<span aria-hidden="true" className="text-accent">{index===i ? "↵" : ""}</span>
            </a>
          ))}
        </div>
        {!items.length && <p className="p-3 text-muted">No matching actions.</p>}
        <div role="status" className="px-3 text-sm select-all">{status}</div>
      </div>
    </dialog>
  );
}
