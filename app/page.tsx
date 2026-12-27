"use client";
import { useEffect, useState } from "react";
import { motion, MotionConfig, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { about, experience, profile, projects, sections, skills } from "@/lib/data";
import { Availability, ContactTools, CommandPalette } from "@/components/QuickActions";
import { hasApi } from "@/services/api";
import GithubActivity from "@/features/github/GithubActivity";
import HeroActivity from "@/features/github/HeroActivity";
import Performance from "@/components/Performance";
import Chat from "@/features/chat/Chat";
import { Heading, Stagger, rise, ease } from "@/components/SectionMotion";
import ActionIcon from "@/components/ActionIcon";
import Booking from "@/components/Booking";

const section = "relative flex min-h-svh snap-start overflow-hidden px-[6vw] wide:px-[8vw]";
const outline = "flex items-center justify-center gap-[13px] rounded-lg border border-white/20 bg-white/[.025] font-semibold hover:bg-accent/5 hover:border-accent motion-safe:hover:-translate-y-[3px]";
const social = outline + " size-[46px] compact:size-[50px]";
const actions = "mt-[26px] flex items-center gap-2.5 compact:mt-[38px] compact:gap-3.5";
const eyebrow = "flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[.16em] text-accent before:h-3 before:w-5 before:-skew-x-[28deg] before:bg-[repeating-linear-gradient(90deg,currentColor_0_4px,transparent_4px_8px)] compact:text-sm";
const corner = "pointer-events-none absolute size-[clamp(9px,.15em,22px)] border-accent/70 transition-[opacity,scale,border-color] duration-300 ease-flow group-hover:border-accent";
const description = "text-[clamp(17px,1.32vw,22px)] leading-[1.65] text-muted";
const subtitle = "my-4 text-[26px] font-bold tracking-[-.04em]";
const row = "flex items-center justify-between gap-4 border-t border-line py-5";
const linkMotion = "[&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:translate-x-[3px] hover:[&_svg]:-translate-y-[3px]";

function Arrow() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M5 19 19 5M5 5h14v14"/></svg>;
}
function Socials() {
  return <>
    <a className={social} aria-label="GitHub" href={profile.github}><svg viewBox="0 0 24 24" width="22" fill="currentColor"><path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.67-3.7-1.3-3.7-1.3-.5-1.28-1.22-1.62-1.22-1.62-1-.68.08-.67.08-.67 1.1.08 1.69 1.14 1.69 1.14.98 1.68 2.57 1.2 3.2.91.1-.71.38-1.2.7-1.47-2.45-.28-5.02-1.22-5.02-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .93-.3 3.03 1.13a10.54 10.54 0 0 1 5.52 0c2.1-1.43 3.02-1.13 3.02-1.13.6 1.51.23 2.63.12 2.91.7.77 1.13 1.75 1.13 2.95 0 4.23-2.58 5.16-5.03 5.43.4.34.75 1.01.75 2.04v3.03c0 .29.2.64.76.53A11 11 0 0 0 12 1Z"/></svg></a>
    <a className={social} aria-label="LinkedIn" href={profile.linkedin}><svg width="21" viewBox="0 0 24 24" fill="currentColor"><path d="M3 2h18a1 1 0 011 1v18a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1M5 9v10h3V9zm1.5-5a1.75 1.75 0 100 3.5 1.75 1.75 0 000-3.5M10 9v10h3v-5.3c0-2.8 3.5-3 3.5 0V19h3v-6.2c0-4.7-4.9-4.9-6.5-2.5V9z" fillRule="evenodd"/></svg></a>
  </>;
}

function Experience() {
  const [expanded, setExpanded] = useState<number | null>(0);
  return <div className="w-full">
    {experience.map((job, index) => {
      const open = expanded === index;
      return <div className={`border-t border-line border-l-2 px-4 transition-colors duration-300 compact:px-6 ${open ? "border-l-accent bg-linear-to-r from-accent/[.065] to-transparent" : "border-l-transparent"}`} key={job.company}>
        <h3>
          <button
            className="group grid w-full grid-cols-[1fr_auto] items-center justify-between gap-1.5 py-5 text-left compact:flex compact:gap-4"
            aria-expanded={open}
            aria-controls={`job-panel-${index}`}
            onClick={() => setExpanded(current => current === index ? null : index)}
          >
            <strong>{job.company}</strong>
            <small className="row-start-2 compact:ml-auto">{job.role} · {job.period}</small>
            <i aria-hidden="true" className="relative col-start-2 row-start-1 size-5 shrink-0">
              <span className="absolute inset-x-0.5 inset-y-[9px] rounded-sm bg-accent" />
              <span className="absolute inset-x-0.5 inset-y-[9px] rotate-90 rounded-sm bg-accent transition-transform duration-420 group-aria-expanded:rotate-0" />
            </i>
          </button>
        </h3>
        <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-420 ease-in-out aria-hidden:grid-rows-[0fr]" id={`job-panel-${index}`} aria-hidden={!open}>
          <div className={`min-h-0 overflow-hidden transition-[opacity,translate] ease-flow ${open ? "delay-75 duration-300" : "-translate-y-2 opacity-0 duration-150"}`}>
            <p className={description}>{job.summary}</p>
            <ul className={description + " mb-6 list-disc pl-[22px] marker:text-accent"}>{job.points.map((point, idx) => (
              <motion.li key={point} initial={false} animate={open ? {opacity:1,y:0} : {opacity:0,y:10}}
                transition={open ? {delay:.08 + idx*.06,duration:.4} : {duration:.15}}>
                {point}
              </motion.li>
            ))}</ul>
            {job.results && <Performance results={job.results} open={open} />}
          </div>
        </div>
      </div>;
    })}
  </div>;
}

function SideNavigation() {
  const [active, setActive] = useState("home");
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    let idleTimer: number | undefined;
    function onScroll() {
      if (idleTimer === undefined) setScrolling(true);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        idleTimer = undefined;
        setScrolling(false);
      }, 1500);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idleTimer);
    };
  }, []);

  useEffect(()=>{
    // Observe a narrow strip 45% down the viewport, even on tall mobile screens.
    let observer: IntersectionObserver;
    function observeSections(){
      observer?.disconnect();
      const top = Math.floor(innerHeight * .45);
      observer = new IntersectionObserver(entries => {
        const current = entries.find(entry => entry.isIntersecting);
        if (current) setActive(current.target.id);
      }, { rootMargin: `-${top}px 0px -${innerHeight-top-1}px 0px` });
      document.querySelectorAll("main > section").forEach(section => observer.observe(section));
    }
    observeSections();
    window.addEventListener("resize",observeSections);
    return ()=>{
      observer.disconnect();
      window.removeEventListener("resize",observeSections);
    };
  },[]);
  return (
    <nav aria-label="Sections" className="fixed top-1/2 right-0 z-5 -translate-y-1/2 compact:right-[1vw]">
      <ul className="relative">
        <motion.li aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 grid h-[clamp(26px,5svh,42px)] place-items-center"
          initial={false}
          animate={{ y: `${sections.findIndex(s => s.id === active) * 100}%` }}
          transition={{ type: "spring", stiffness: 310, damping: 32 }}>
          <span className="size-[9px] rounded-full bg-accent shadow-[0_0_10px_#ff465566] compact:size-3"/>
        </motion.li>
        {sections.map(({id,label}) => {
          const selected = active === id;
          return <li key={id}>
            <a href={"#" + id} aria-label={label} aria-current={selected ? "location" : undefined}
              className="group relative grid h-[clamp(26px,5svh,42px)] w-7 place-items-center compact:w-10">
              <span className={`pointer-events-none absolute right-full hidden font-mono text-xs text-ink transition-[opacity,translate] duration-400 ease-flow group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 wide:block ${selected && scrolling ? "translate-x-0 opacity-100" : "translate-x-1.5 opacity-0"}`}>
                {label}
              </span>
              <span aria-hidden="true" className="size-1.5 rounded-full bg-muted/55 transition duration-300 ease-flow group-hover:scale-125 group-hover:bg-ink compact:size-2"/>
            </a>
          </li>;
        })}
      </ul>
    </nav>
  );
}

export default function Portfolio() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const reducedMotion = useReducedMotion();

  return <MotionConfig reducedMotion="user">
    <motion.div aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent"
      style={{ scaleX: reducedMotion ? scrollYProgress : progress }}
    />
    <header className="pointer-events-none fixed inset-x-0 top-0 z-5 flex h-[76px] items-center justify-between bg-transparent px-[6vw] compact:h-[100px] wide:px-[8vw] [&_a]:pointer-events-auto">
      <a href="#home" className="inline-flex -skew-x-12 text-[32px] font-black tracking-[-3px] drop-shadow-[0_1px_5px_#000]" aria-label="Salman Faris home">
        S<span className="text-accent">F</span>
      </a>
      <a className="group flex h-10 items-center gap-3 rounded-lg border border-white/25 px-4 text-sm font-semibold drop-shadow-[0_1px_4px_#000] hover:border-accent compact:h-12 compact:px-6 compact:text-[15px]" href="#contact">
        Let’s talk <ActionIcon action="calendar" className="size-[18px] text-accent"/>
      </a>
    </header>
    <SideNavigation/>
    <main>
      <section id="home" className={section + " items-start bg-[radial-gradient(ellipse_at_76%_37%,#1a1b23_0%,#101116_38%,#090a0e_78%)] pt-[max(130px,22svh)] pb-[180px] compact:items-center compact:py-[110px]"}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_12%,rgb(255_30_58_/_0.15),transparent_55%)] wide:bg-[radial-gradient(ellipse_at_75%_50%,rgb(255_24_48_/_0.14),transparent_47%)]" />
        <div aria-hidden="true" className="circuit-grid pointer-events-none absolute inset-0 opacity-45 wide:opacity-100" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] bg-linear-to-b from-page/0 via-page/65 via-60% to-page to-95% compact:h-[32%]" />
        <div className="relative w-full">
          <Availability/>
          <h1 aria-label={profile.name} className="group -ml-[.046em] mb-6 w-fit text-[14.05vw] font-bold leading-[1.02] tracking-[-.065em] compact:text-[clamp(74px,8.85vw,178px)] wide:text-[clamp(70px,7.45vw,158px)]">
            <span className="sr-only">{profile.name}</span>
            <span className="relative block transition-[color,scale] duration-420 ease-flow group-hover:text-accent motion-safe:group-hover:scale-[1.035]">
              <span aria-hidden="true" className={corner + " -top-[.04em] -left-[.11em] border-t-2 border-l-2"} />
              <span aria-hidden="true" className={corner + " -right-[.14em] -bottom-[.04em] border-r-2 border-b-2"} />
              <span aria-hidden="true" className={corner + " -top-[.04em] -right-[.14em] origin-top-right scale-0 border-t-2 border-r-2 opacity-0 group-hover:scale-100 group-hover:opacity-100"} />
              <span aria-hidden="true" className={corner + " -bottom-[.04em] -left-[.11em] origin-bottom-left scale-0 border-b-2 border-l-2 opacity-0 group-hover:scale-100 group-hover:opacity-100"} />
              <span aria-hidden="true" className="block overflow-hidden whitespace-nowrap pr-[.07em]">
                {Array.from(profile.name + ".").map((letter, index) => (
                  <motion.span key={index}
                    data-letter={letter}
                    className={letter === "." ? "inline-block text-accent transition-colors duration-300 group-hover:text-ink" : "name-web relative inline-block"}
                    initial={{ y: "115%" }} animate={{ y: 0 }}
                    transition={{ delay: .35 + index * .045, duration: .8, ease }}>
                    {letter === " " ? "\u00a0" : letter}
                  </motion.span>
                ))}
              </span>
            </span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: .7, ease }} className="mb-3 text-lg font-bold tracking-tight text-ink compact:text-2xl">Building systems that scale.</motion.p>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: .7, ease }} className="max-w-[21em] text-[17px] leading-[1.55] tracking-[-.018em] text-muted compact:max-w-[22em] compact:text-[clamp(19px,1.53vw,28px)] wide:max-w-[min(25em,44vw)]">I&apos;m a backend-focused full-stack developer who turns complex business requirements into reliable APIs, efficient data pipelines, and scalable software architectures.</motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.55, duration: .7, ease }} className={actions + " flex-wrap wide:max-w-[48vw]"}>
            <a className="group flex h-[46px] items-center justify-center gap-2 rounded-lg bg-accent px-3.5 text-sm font-bold text-page shadow-[0_6px_30px_#ff22332b] hover:bg-[#ff6974] hover:text-page motion-safe:hover:-translate-y-[3px] max-[390px]:w-full compact:h-[54px] compact:gap-5 compact:px-[27px] compact:text-base" href="#projects">View projects <ActionIcon action="projects" className="size-5"/></a>
            <a className={outline + " h-[46px] px-3.5 text-sm max-[390px]:w-full compact:h-[54px] compact:px-[23px] compact:text-[15px] [&_svg]:w-4 [&_svg]:text-accent"} href="/Salman-Faris-Resume.pdf" download>
              Resume
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>
              </svg>
            </a>
            <div className="flex gap-3 max-[1100px]:mt-1.5 max-[1100px]:w-full"><Socials/></div>
          </motion.div>
          <HeroActivity/>
        </div>
        <a href="#about" className="absolute bottom-8 flex items-center gap-2 font-mono text-[9px] font-medium uppercase tracking-[.12em] text-[#afafb2] compact:bottom-[5.4vh] compact:gap-[13px] compact:text-[11px]">
          <i className="flex h-[30px] w-[19px] justify-center rounded-full border-[1.5px] border-[#aaa] pt-1.5 before:h-1.5 before:w-[3px] before:animate-roll before:rounded-full before:bg-accent"/>Scroll to explore</a>
      </section>
      {sections.slice(1).map((s,i)=><section key={s.id} id={s.id}
        className={`${section} pb-[100px] max-compact:pr-[max(6vw,28px)] compact:pb-[104px] wide:pr-[max(8vw,136px)] even:bg-[radial-gradient(ellipse_at_85%_50%,#28101788,transparent_62%)] odd:bg-[radial-gradient(ellipse_at_5%_50%,#171a24aa,transparent_65%)] ${
          s.id==="about" ? "scroll-mt-14 items-start pt-9 compact:scroll-mt-16 compact:pt-12" :
          s.id==="experience" ? "items-start pt-[100px] compact:pt-[120px] [overflow-anchor:none]" :
          "items-center pt-[100px] compact:pt-[120px]"
        }`}>
        <div className="relative w-full [&_p]:mb-[18px]">
          {s.id !== "contact" && <>
            <div className={eyebrow}>0{i+1} / {s.label}</div>
            <Heading>{["About me","Technical skills","Experience","Selected projects"][i]}<span className="text-accent">.</span></Heading>
          </>}
          {i===0 && <div className="grid gap-[7vw] wide:grid-cols-[1.5fr_1fr]">
            <Stagger amount={.3}>
              {about.summary.map(p=><motion.p variants={rise} className={description} key={p}>{p}</motion.p>)}
              <motion.div variants={rise}>
                <h3 className={subtitle}>Education</h3>
                <p className={description}>{about.education.degree} · {about.education.school} · {about.education.period}</p>
              </motion.div>
            </Stagger>
            <Stagger amount={.3}>
              <motion.div variants={rise}>
                <h3 className={subtitle}>Certifications</h3>
              {about.certifications.map(c=><a className={row + " " + linkMotion + " text-[clamp(17px,1.32vw,22px)] leading-[1.65]"} key={c.name} href={c.url}><div>{c.name}<br/><small>{c.issuer} · {c.date}</small></div><Arrow/></a>)}
              </motion.div>
              <motion.div variants={rise}>
                <h3 className={subtitle}>Languages</h3><p className={description}>{about.languages}</p>
              </motion.div>
            </Stagger>
          </div>}
          {i===1 && <Stagger>{skills.map(group=>(
            <motion.div variants={rise} className={row + " max-compact:grid compact:grid compact:grid-cols-[1fr_3fr]"} key={group.group}>
              <strong>{group.group}</strong>
              <ul className="flex flex-wrap gap-2 compact:justify-end">
                {group.items.map(item=>(
                  <li key={item} className="rounded-md border border-line bg-white/[.035] px-3 py-1.5 font-mono text-sm text-slate-300 transition duration-300 ease-flow hover:border-accent/60 hover:bg-accent/10 hover:text-ink hover:shadow-[0_4px_16px_#ff46551f] motion-safe:hover:-translate-y-0.5">
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}</Stagger>}
          {i===2 && <Experience/>}
          {i===3 && <Stagger className="grid gap-5 wide:grid-cols-3">
            {projects.map((p,index)=><motion.article variants={rise} key={p.title} className="relative flex flex-col rounded-xl border border-line bg-linear-to-br from-white/[.055] to-white/[.01] p-6 transition-[border-color,translate] duration-300 before:absolute before:-top-px before:left-6 before:h-0.5 before:w-10 before:bg-accent hover:border-accent/40 motion-safe:hover:-translate-y-1">
              <div className="flex items-center justify-between"><small>{p.period}</small><span className="font-mono text-xs text-accent">[ 0{index+1} ]</span></div>
              <h3 className={subtitle}>{p.title}</h3>
              <p className={description}>{p.description}</p>
              <small className="mt-auto pt-3">{p.tech.join(" · ")}</small>
              {p.links && <div>{p.links.map(l=><a className={linkMotion + " mt-5 mr-3 inline-flex items-center gap-1 text-sm [&_svg]:w-4 [&_svg]:text-accent"} key={l.href} href={l.href}>{l.label} <Arrow/></a>)}</div>}
            </motion.article>)}
          </Stagger>}
          {s.id==="projects" && <GithubActivity/>}
          {s.id==="contact" && <Stagger amount={.4} className="w-fit max-w-full">
              <div className={eyebrow}>0{i+1} / {s.label}</div>
              <Booking/>
              <motion.a variants={rise} className={linkMotion + " inline-flex items-center gap-2 border-b border-accent/50 pb-2 text-[clamp(15px,1.6vw,32px)] tracking-[-.03em] [&_svg]:w-[15px] [&_svg]:text-accent"} href={"mailto:"+profile.email}>{profile.email} <Arrow/></motion.a>
              <ContactTools/>
              <motion.div variants={rise} className={actions + " flex-wrap"}>
                <Socials/>
                <a className={social} href={`https://wa.me/${profile.phone.replace(/\D/g, "")}`}
                  target="_blank" rel="noopener noreferrer" aria-label="Chat with Salman on WhatsApp" title="WhatsApp">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="currentColor">
                    <path fillRule="evenodd" d="M12 1a11 11 0 0 0-9.54 16.48L1 23l5.65-1.48A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.74 16.65l-.36-.22-3.08.81.82-3-.24-.38A9 9 0 0 1 12 3Z"/>
                    <path d="M8.33 6.9c.22 0 .42.02.58.41l1.03 2.46c.1.25.06.43-.08.63l-.82 1.04c-.15.17-.16.33-.04.54a8.12 8.12 0 0 0 3.97 3.4c.25.11.43.08.6-.13l1.08-1.34c.17-.22.36-.26.62-.15l2.37 1.12c.28.14.43.22.44.39.05.58-.12 1.42-.46 1.86-.47.61-1.59 1.14-2.42 1.14-1.33 0-3.62-.92-5.34-2.38-1.49-1.26-3.84-3.92-3.84-6.15 0-1.14.55-2.06 1.18-2.61.25-.21.54-.23 1.13-.23Z"/>
                  </svg>
                </a>
                <a className="whitespace-nowrap compact:ml-5" href="#home">Back to top ↑</a>
              </motion.div>
              {hasApi && <p className="mt-4 text-xs leading-relaxed text-muted">This site uses a visitor cookie and records your IP address and approximate location for visit analytics. Contact details shared in chat are linked to your visit.</p>}
          </Stagger>}
        </div>
      </section>)}
    </main>
    <CommandPalette/>
    <Chat/>
  </MotionConfig>;
}
