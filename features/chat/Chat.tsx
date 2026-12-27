"use client";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import WebCorner from "./WebCorner";
import ChatGuide from "./ChatGuide";
import GuideSound from "./GuideSound";
import { profile } from "@/lib/data";
import { hasApi } from "@/services/api";
import MilesMask from "./MilesMask";
import { useChat } from "./useChat";

const prompts = ["What are his skills?", "Show me his projects", "Where has he worked?"];

const control = "rounded-lg border border-line px-[13px] py-2.5 text-sm";
const option = control + " text-ink hover:border-accent";
const submit = control + " bg-accent font-bold text-[#101010] hover:bg-[#ff6974] hover:text-black";

export default function Chat() {
  const { open, started, name, messages, error, offline, busy, begin, send, status, clear, setOpen } = useChat();
  const log = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open]);
  function close(){setOpen(false);requestAnimationFrame(()=>toggle.current?.focus())}
  return <AnimatePresence initial={false}>
    {open ? <motion.aside key="panel" className="fixed right-[4vw] bottom-[4vh] z-7 flex max-h-[88dvh] w-[min(390px,92vw)] flex-col gap-3.5 overflow-auto no-scrollbar rounded-xl border border-white/15 border-t-accent bg-[#111218] p-[22px] text-[15px] leading-[1.45] text-muted shadow-[0_10px_60px_#0009] [&_input]:min-w-0 [&_input]:w-full [&_input]:bg-[#111] [&_input]:text-ink" role="dialog" aria-label="Portfolio assistant"
      onKeyDown={e=>{if(e.key==="Escape")close()}}
      initial={{opacity:0,y:14,scale:.97}}
      animate={{opacity:1,y:0,scale:1}}
      exit={{opacity:0,y:10,scale:.98,pointerEvents:"none",transition:{duration:.18}}}
      transition={{duration:.32,ease:[.22,1,.36,1]}}>
    <div className="flex items-center gap-3 text-ink">
      <MilesMask/>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-bold tracking-tight">Hi, <span className="text-accent">Miles</span> here!</h2>
        <p className="text-sm text-muted">Salman’s portfolio assistant.</p>
      </div>
      <button className="size-8 shrink-0 text-[25px] leading-none" autoFocus aria-label="Close chat" onClick={close}>×</button>
    </div>
    {error && <div role="alert" className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm text-ink">{error}</div>}
    {offline?<><p>Chat is offline. You can email Salman at {profile.email}.</p><button className={option} onClick={()=>status()}>Retry</button></>:!started?<><p>Ask about Salman’s experience, skills, or projects.</p>
    <form className="grid gap-2.5" onSubmit={e=>{e.preventDefault();begin(Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>)}}>
      {(hasApi?["Name","Email","Company","Position","Purpose"]:["Name"]).map(f=><input className={control} key={f} required={f==="Name"} aria-label={f} type={f==="Email"?"email":"text"} autoComplete={f==="Email"?"email":f==="Name"?"name":undefined} maxLength={f==="Email"?254:100} name={f.toLowerCase()} placeholder={f==="Email"?"Email (optional)":f}/>)}
      <button className={submit} disabled={busy}>Start chat</button>
      <button className={option} type="button" disabled={busy} onClick={()=>begin({})}>{hasApi?"Continue without contact details":"Stay anonymous"}</button>
    </form></>:<>
    <div className="grid max-h-[42dvh] shrink-0 content-start gap-2.5 overflow-auto no-scrollbar text-white [&_p]:rounded-lg [&_p]:p-3 [&_p]:whitespace-pre-wrap [&_p]:[overflow-wrap:anywhere]" ref={log} aria-live="polite"><p className="bg-[#28282c]">Hi{name?" "+name:""}! What would you like to know about Salman?</p>{messages.map((m,i)=><p key={i} className={m.role==="user" ? "ml-[30px] bg-[#541823]" : "bg-[#28282c]"}>{m.content}</p>)}</div>
    {!messages.length&&prompts.map(q=><button className={option} key={q} disabled={busy} onClick={()=>send(q)}>{q}</button>)}
    <form className="flex items-center gap-2.5" onSubmit={e=>{e.preventDefault();send(e.currentTarget.question.value);e.currentTarget.reset()}}><input className={control} name="question" aria-label="Question" placeholder="Ask about Salman…" required disabled={busy} maxLength={500}/><button className={submit} disabled={busy}>Send</button></form>
    {!hasApi&&<button className={option} onClick={()=>{clear()}}>Clear chat</button>}</>}
    {hasApi && <p className="text-xs">We store chats, your IP address and approximate location. Contact details you share are linked to this visit.</p>}
  </motion.aside>:<motion.div key="launcher" className="fixed right-[4vw] bottom-6 z-6 flex items-center gap-2 compact:bottom-[4.4vh]"
    initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,pointerEvents:"none"}}
    transition={{duration:.16}}>
    <GuideSound/>
    <button ref={toggle} className="relative flex h-[45px] items-center justify-center gap-[13px] rounded-lg border border-accent/40 bg-[#141117fa] px-4 text-sm font-semibold shadow-[0_5px_30px_#0005] hover:border-accent motion-safe:hover:-translate-y-[3px] compact:h-[51px] compact:px-[23px] compact:text-[15px] [&_svg]:fill-accent" onClick={()=>{setOpen(true)}}>
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <WebCorner className="size-6 compact:size-7 top-0 left-0"/>
      <WebCorner className="size-6 compact:size-7 right-0 bottom-0 rotate-180"/>
    </span>
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M10 2Q11 11 20 12Q11 13 10 22Q9 13 0 12Q9 11 10 2M19 0Q19.5 4.5 24 5Q19.5 5.5 19 10Q18.5 5.5 14 5Q18.5 4.5 19 0"/></svg>
    Ask about me
    <ChatGuide/>
    </button>
  </motion.div>}
  </AnimatePresence>
}
