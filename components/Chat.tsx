"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import WebCorner from "./WebCorner";
import ChatGuide from "./ChatGuide";
import GuideSound from "./GuideSound";
import { profile, pixelMindResults, experience, projects, about, skills } from "@/lib/data";

type Message = { role: "user" | "assistant"; content: string };
const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/,"");
const key = "salman-chat-v1";
const prompts = ["What are his skills?", "Show me his projects", "Where has he worked?"];

function answer(input:string) {
  const q=input.toLowerCase();
  if (/available|availability|remote|opportunities/.test(q)) return profile.availability+". "+profile.workPreference+" from "+profile.location+".";
  if (/latency|response times?|performance|optimization|optimisation/.test(q)) {
    return "Approximate Pixel Mind API response times before and after optimization.\n"+
      pixelMindResults.api.map(([name,before,after])=>name+" — "+before+" → "+after).join("\n");
  }
  if (/migration|migrated/.test(q)) return experience[0].points[1];
  if (/contact|email|hire|reach/.test(q)) return "You can reach Salman at "+profile.email;
  if (/where.*(based|live)|location/.test(q)) return profile.location;
  if (/education|degree|studied|university|college/.test(q)) return about.education.degree+" at "+about.education.school+" ("+about.education.period+")";
  if (/certificat|certified|courses/.test(q)) return about.certifications.map(c=>c.name+" — "+c.issuer+" ("+c.date+")").join("\n");
  if (/linkedin/.test(q)) return profile.linkedin;
  if (/github/.test(q)) return profile.github;
  if (/speak|spoken|english|malayalam|hindi|arabic/.test(q) || (q.includes("language") && !/program|cod(e|ing)/.test(q))) return about.languages;
  if (/how (many years|long)|years of experience/.test(q)) return about.facts[0]+".";
  const project=projects.find(p=>q.includes(p.title.split(" ")[0].toLowerCase())) || (/bank/.test(q)?projects[1]:/game|commerce/.test(q)?projects[0]:/blind/.test(q)?projects[2]:null);
  if(project) return project.description;
  const job=experience.find(e=>q.includes(e.company.toLowerCase().split(" ")[0]));
  if(job) return job.role+" at "+job.company+" ("+job.period+"). "+job.summary+" "+job.points.join(" ");
  if(/project|portfolio|built/.test(q))return projects.map(p=>p.title+" — "+p.description).join("\n\n");
  if(/work|experience|job|career|employer/.test(q))return experience.map(e=>e.role+" at "+e.company+" ("+e.period+")").join("\n\n");
  if(/skill|stack|tech|language|backend|frontend/.test(q)||skills.some(s=>s.items.some(t=>q.includes(t.toLowerCase()))))return skills.map(s=>s.group+": "+s.items.join(", ")).join("\n");
  if(/salman|about|who|^hi\b|hello/.test(q))return profile.name+" is a "+profile.role.toLowerCase()+" based in "+profile.location+". "+profile.intro.replace("I build","He builds");
  return "I couldn’t find that in Salman’s portfolio. Try a question about his skills, work or projects, or email "+profile.email+".";
}
async function request(path:string, body?:object){
  const res=await fetch(api+"/api/"+path,{credentials:"include",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
  if(!res.ok)throw Error("Unavailable");
  return res;
}
const control = "rounded-lg border border-line px-[13px] py-2.5 text-sm";
const option = control + " text-ink hover:border-accent";
const submit = control + " bg-accent font-bold text-[#101010] hover:bg-[#ff6974] hover:text-black";

export default function Chat(){
  const [open,setOpen]=useState(false);
  const [started,start]=useState(false);
  const [busy,setBusy]=useState(false);
  const [offline,setOffline]=useState(false);
  const [messages,setMessages]=useState<Message[]>([]);
  const [name,setName]=useState("");
  const log=useRef<HTMLDivElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(api){
      request("visit",{}).catch(()=>{});
      request("chat/history").then(r=>r.json()).then(data=>{if(data.messages?.length){setMessages(data.messages);start(true)}}).catch(()=>{});
    }else{
      try{
        const saved=JSON.parse(localStorage.getItem(key)||"null");
        if(saved?.expires>Date.now()){setMessages(saved.messages);setName(saved.name);start(true)}
        else localStorage.removeItem(key);
      }catch{}
    }
  },[]);
  useEffect(()=>{
    if(log.current)log.current.scrollTop=log.current.scrollHeight;
    if(started&&!api)try{localStorage.setItem(key,JSON.stringify({messages:messages.slice(-40),name,expires:Date.now()+90*86400000}))}catch{}
  },[messages,started,name,open]);
  async function status(){
    if(!api)return;
    try{const data=await (await request("chat/status")).json();setOffline(data.online===false||data.status==="offline")}catch{setOffline(true)}
  }
  async function begin(info:Record<string,string>){
    setBusy(true);
    try{
      if(api)await request("chat/start",{...info,isAnonymous:!info.name});
      setName(info.name||"");start(true);
    }catch{setOffline(true)}finally{setBusy(false)}
  }
  async function send(input:string){
    const message=input.trim();
    if(!message||busy)return;
    const next:Message[]=[...messages,{role:"user",content:message}];
    setMessages(next);setBusy(true);
    const reply=(content:string)=>setMessages([...next,{role:"assistant",content}]);
    try{
      if(!api){reply(answer(message));return}
      const res=await request("chat/message",{message});
      const reader=res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer="",content="";
      while(true){
        const {value,done}=await reader.read();
        buffer+=(value||"")+(done?"\n":"");
        const lines=buffer.split(/\r?\n/);
        buffer=lines.pop()!;
        for(const line of lines){
          if(!line.startsWith("data:"))continue;
          const data=line.slice(5).trimStart();
          if(data==="[DONE]")continue;
          try{const d=JSON.parse(data);content+=typeof d==="string"?d:d.delta??d.text??d.token??""}catch{content+=data}
        }
        if(content)reply(content);
        if(done)break;
      }
      if(!content)throw Error();
    }catch{setOffline(true)}finally{setBusy(false)}
  }
  function close(){setOpen(false);requestAnimationFrame(()=>toggle.current?.focus())}
  return <AnimatePresence initial={false}>
    {open ? <motion.aside key="panel" className="fixed right-[4vw] bottom-[4vh] z-7 flex max-h-[88dvh] w-[min(390px,92vw)] flex-col gap-3.5 overflow-auto rounded-xl border border-white/15 border-t-accent bg-[#111218] p-[22px] text-[15px] leading-[1.45] text-muted shadow-[0_10px_60px_#0009] [&_input]:min-w-0 [&_input]:w-full [&_input]:bg-[#111] [&_input]:text-ink" role="dialog" aria-label="Portfolio assistant"
      onKeyDown={e=>{if(e.key==="Escape")close()}}
      initial={{opacity:0,y:14,scale:.97}}
      animate={{opacity:1,y:0,scale:1}}
      exit={{opacity:0,y:10,scale:.98,pointerEvents:"none",transition:{duration:.18}}}
      transition={{duration:.32,ease:[.22,1,.36,1]}}>
    <div className="flex items-center justify-between text-base text-ink"><b>{api?"AI assistant":"Portfolio assistant"}</b><button className="text-[25px]" autoFocus aria-label="Close chat" onClick={close}>×</button></div>
    {offline?<><p>Chat is offline. You can email Salman at {profile.email}.</p><button className={option} onClick={status}>Retry</button></>:!started?<><p>Ask about Salman’s experience, skills, or projects.</p>
    <form className="grid gap-2.5" onSubmit={e=>{e.preventDefault();begin(Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>)}}>
      {(api?["Name","Company","Position","Purpose"]:["Name"]).map(f=><input className={control} key={f} required={f==="Name"} aria-label={f} maxLength={100} name={f.toLowerCase()} placeholder={f}/>)}
      <button className={submit} disabled={busy}>Start chat</button>
      <button className={option} type="button" disabled={busy} onClick={()=>begin({})}>Stay anonymous</button>
    </form></>:<>
    <div className="grid max-h-[42dvh] min-h-[110px] gap-2.5 overflow-auto text-white [&_p]:rounded-lg [&_p]:p-3 [&_p]:whitespace-pre-wrap [&_p]:[overflow-wrap:anywhere]" ref={log} aria-live="polite"><p className="bg-[#28282c]">Hi{name?" "+name:""}! What would you like to know about Salman?</p>{messages.map((m,i)=><p key={i} className={m.role==="user" ? "ml-[30px] bg-[#541823]" : "bg-[#28282c]"}>{m.content}</p>)}</div>
    {!messages.length&&prompts.map(q=><button className={option} key={q} disabled={busy} onClick={()=>send(q)}>{q}</button>)}
    <form className="flex items-center gap-2.5" onSubmit={e=>{e.preventDefault();send(e.currentTarget.question.value);e.currentTarget.reset()}}><input className={control} name="question" aria-label="Question" placeholder="Ask about Salman…" required maxLength={500}/><button className={submit} disabled={busy}>Send</button></form>
    {!api&&<button className={option} onClick={()=>{start(false);setMessages([]);setName("");localStorage.removeItem(key)}}>Clear chat</button>}</>}
    <p className="text-xs">{api?"Chats are stored to improve this experience.":"Answers use local portfolio data. Chats stay in this browser."}</p>
  </motion.aside>:<motion.div key="launcher" className="fixed right-[4vw] bottom-6 z-6 flex items-center gap-2 compact:bottom-[4.4vh]"
    initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,pointerEvents:"none"}}
    transition={{duration:.16}}>
    <GuideSound/>
    <button ref={toggle} className="relative flex h-[45px] items-center justify-center gap-[13px] rounded-lg border border-accent/40 bg-[#141117fa] px-4 text-sm font-semibold shadow-[0_5px_30px_#0005] hover:border-accent motion-safe:hover:-translate-y-[3px] compact:h-[51px] compact:px-[23px] compact:text-[15px] [&_svg]:fill-accent" onClick={()=>{setOpen(true);status()}}>
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <WebCorner className="size-6 compact:size-7 top-0 left-0"/>
      <WebCorner className="size-6 compact:size-7 right-0 bottom-0 rotate-180"/>
    </span>
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M10 2Q11 11 20 12Q11 13 10 22Q9 13 0 12Q9 11 10 2M19 0Q19.5 4.5 24 5Q19.5 5.5 19 10Q18.5 5.5 14 5Q18.5 4.5 19 0"/></svg>
    {api?"Ask AI":"Ask about me"}
    <ChatGuide/>
    </button>
  </motion.div>}
  </AnimatePresence>
}
