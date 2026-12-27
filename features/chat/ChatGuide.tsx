import { useEffect, useRef } from "react";

// Joint coordinates are in the original PNG's pixel space.
function Character() {
  return (
    <svg viewBox="110 24 126 276" className="absolute inset-0 size-full animate-chat-turn overflow-visible">
      <defs>
        <image id="guide-art" href="/chat-poses.png" width="651" height="326"/>
        <clipPath id="guide-core">
          <path d="M110 24H236V124L202 134L190 148L185 170L195 201L201 218L180 230L160 225L130 225L146 144L110 121Z"/>
        </clipPath>
        <clipPath id="guide-far-arm"><path d="M118 149L148 136L150 152L137 194H116Z"/></clipPath>
        <clipPath id="guide-near-arm"><path d="M189 135L202 133L226 149V197L193 198L182 166Z"/></clipPath>
        <clipPath id="guide-left-leg"><path d="M140 219L164 224L169 265H130Z"/></clipPath>
        <clipPath id="guide-shoe"><path d="M110 258H170V300H110Z"/></clipPath>
        <clipPath id="guide-right-leg"><path d="M173 225L193 220L232 275V300H180Z"/></clipPath>
      </defs>
      <g className="origin-[150px_219px] animate-chat-limb [--stride:38deg] [--tuck:65deg] [--reach:15deg]">
        <use href="#guide-art" clipPath="url(#guide-left-leg)"/>
        <use href="#guide-art" clipPath="url(#guide-shoe)" className="origin-[155px_276px] animate-chat-tap"/>
      </g>
      <use href="#guide-art" clipPath="url(#guide-right-leg)" className="origin-[182px_223px] animate-chat-limb [--stride:-38deg] [--tuck:-28deg] [--reach:-18deg]"/>
      <g className="origin-[144px_147px] animate-chat-far-arm">
        <use href="#guide-art" clipPath="url(#guide-far-arm)" className="animate-chat-descent [--free:1] [--holding:0]"/>
      </g>
      <path d="M148 146Q170 123 193 141L198 191Q183 211 140 198Z" fill="#343948" stroke="#1b1728" strokeWidth="3"/>
      <use href="#guide-art" clipPath="url(#guide-core)"/>
      <g className="origin-[194px_146px] animate-chat-near-arm">
        <use href="#guide-art" clipPath="url(#guide-near-arm)" className="animate-chat-descent [--free:1] [--holding:0]"/>
      </g>
      {/* In the inverted pose the strand runs between the shoes to both gloves. */}
      <g className="animate-chat-descent opacity-0 [--free:0] [--holding:1]" stroke="#1b1728" strokeWidth="3" strokeLinejoin="round">
        <path d="M173 301V185" stroke="white" strokeOpacity=".85" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
        <path fill="#41495a" d="M146 138Q126 137 122 171L126 191L154 215L168 197L146 178L151 151M193 136Q211 134 220 167L218 183L193 201L180 184L199 168L189 150"/>
        <path fill="#596070" stroke="none" d="M128 173L132 155L143 143L138 172L154 194L130 184ZM199 141L216 167L210 179L191 188L205 169Z"/>
        <path fill="#bc3344" d="M148 211L163 192L171 199L156 218ZM177 182L187 177L201 196L191 203Z"/>
        <path fill="#332a40" d="M190 197L176 202Q162 201 162 186L165 178L180 177ZM157 211L168 195L181 196Q187 203 182 218L168 220Z"/>
        <path fill="none" stroke="#bd4052" strokeWidth="2.5" d="M165 184L178 182M165 191L178 189M171 202L183 203M169 210L182 211"/>
      </g>
    </svg>
  );
}

export default function ChatGuide() {
  const guide = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const base = guide.current;
    const controls = base?.closest("button")?.parentElement;
    const link = document.querySelector('header a[href="#contact"]');
    if (!base || !link || !controls) return;
    const align = () => {
      const start = link.getBoundingClientRect();
      const end = base.getBoundingClientRect();
      base.style.setProperty("--callout-width", (end.left - controls.getBoundingClientRect().left - 10) + "px");
      base.style.setProperty("--web-x", (start.left + start.width / 2 - end.left - end.width / 2) + "px");
      const distance = Math.max(0, end.top - start.bottom);
      base.style.setProperty("--web-start", -distance + "px");
      base.style.setProperty("--drop", distance / 2 + "px");
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(link);
    observer.observe(base);
    observer.observe(controls);
    // A remounted SVG can start later than the flight already in progress.
    const syncPose = () => {
      const parts = base.getAnimations({ subtree: true }).filter(
        (part): part is CSSAnimation => part instanceof CSSAnimation && part.animationName.startsWith("chat-")
      );
      const start = parts.find(part => part.animationName === "chat-flight")?.startTime;
      if (start == null) return;
      for (const part of parts) {
        if (part.startTime !== start) part.startTime = start;
      }
    };
    syncPose();
    base.addEventListener("animationstart", syncPose);
    window.addEventListener("resize", align);
    return () => {
      observer.disconnect();
      base.removeEventListener("animationstart", syncPose);
      window.removeEventListener("resize", align);
    };
  }, []);

  return (
    <span ref={guide} aria-hidden="true" className="pointer-events-none absolute right-3 bottom-full aspect-126/276 h-[clamp(68px,11dvh,104px)] select-none motion-reduce:hidden compact:right-5">
      <span className="absolute right-[calc(100%+10px)] bottom-[max(16px,30%)] w-[var(--callout-width,180px)] animate-chat-prompt rounded-xl border border-accent/40 bg-[#171820] px-3 py-2 text-left text-[13px] leading-snug text-ink shadow-lg after:absolute after:top-1/2 after:-right-[5px] after:size-2 after:-translate-y-1/2 after:rotate-45 after:border-t after:border-r after:border-accent/40 after:bg-[#171820]">
        Do you want to know more about <span className="text-accent">Salman?</span>
      </span>
      <span className="absolute top-0 left-0 h-0 w-full animate-chat-flight">
        <span className="absolute inset-y-0 left-1/2 w-[1.5px] origin-top -translate-x-1/2 animate-chat-web bg-white/85"/>
        <span className="absolute top-full left-0 aspect-126/276 w-full animate-chat-jump">
          <span className="absolute inset-0 animate-chat-spin">
            <span className="absolute inset-0 animate-chat-step"><Character/></span>
          </span>
        </span>
      </span>
    </span>
  );
}
