import { useEffect, useRef, useState } from "react";
import { useIsPresent } from "framer-motion";

export default function GuideSound() {
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const present = useIsPresent();

  function toggle() {
    setFailed(false);
    if (enabled) {
      setEnabled(false);
      return;
    }
    try {
      // Unlock audio directly in the visitor's click handler.
      const audio = new AudioContext();
      context.current = audio;
      setEnabled(true);
      void audio.resume().catch(() => {
        if (context.current === audio) {
          setEnabled(false);
          setFailed(true);
        }
      });
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => {
    const audio = context.current;
    const flight = button.current?.parentElement?.querySelector(".animate-chat-flight");
    if (!enabled || !present || !audio || !flight) return;
    const controller = new AbortController();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const prompt = button.current?.parentElement?.querySelector(".animate-chat-prompt");
    const speech = window.speechSynthesis;
    let question: SpeechSynthesisUtterance | undefined;
    let web: AudioBuffer | undefined;
    let source: AudioBufferSourceNode | undefined;

    function stop() {
      source?.stop();
      source = undefined;
      if (question) {
        speech.cancel();
        question = undefined;
      }
    }

    // Re-read the visual clock on each loop instead of accumulating timer drift.
    const schedule = (event?: Event) => {
      if (event?.type === "animationiteration" && event.target !== flight) return;
      stop();
      if (document.hidden || motion.matches) return;
      const timing = flight.getAnimations()[0]?.effect?.getComputedTiming();
      if (!timing || timing.progress == null) return;
      const phase = timing.progress;
      const seconds = Number(timing.duration) / 1000;
      // Read the exact visible question, allowing time to finish before the flip.
      if (phase * seconds < 1.8 && speech && prompt?.textContent) {
        const line = new SpeechSynthesisUtterance(prompt.textContent.trim());
        const voices = speech.getVoices();
        const voice = voices.find(v => /^en[-_]IN$/i.test(v.lang))
          ?? voices.find(v => /^en[-_]/i.test(v.lang));
        line.lang = voice?.lang ?? "en-US";
        if (voice) line.voice = voice;
        line.rate = .93;
        line.onend = line.onerror = () => {
          if (question === line) question = undefined;
        };
        question = line;
        speech.speak(line);
      }
      // The web extends 2.8 seconds before landing and releases 1.12 seconds before it.
      const remaining = (1 - phase) * seconds;
      if (web && remaining - 1.12 >= web.duration) {
        source = audio.createBufferSource();
        source.buffer = web;
        source.connect(audio.destination);
        source.start(audio.currentTime + Math.max(0, remaining - 2.8));
      }
    };

    fetch("/web-stretch.wav", { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("Audio unavailable");
      return audio.decodeAudioData(await response.arrayBuffer());
    }).then(clip => {
      if (controller.signal.aborted) return;
      web = clip;
      schedule();
    }).catch(() => {
      if (!controller.signal.aborted) {
        setFailed(true);
        setEnabled(false);
      }
    });
    flight.addEventListener("animationiteration", schedule);
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      controller.abort();
      stop();
      flight.removeEventListener("animationiteration", schedule);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", schedule);
      context.current = null;
      void audio.close();
    };
  }, [enabled, present]);

  const label = failed ? "Sound unavailable. Try again" : enabled ? "Mute character" : "Enable character sound";
  return (
    <button ref={button} type="button" title={label} aria-label={label} aria-pressed={enabled} onClick={toggle}
      className="grid size-11 place-items-center rounded-lg border border-line bg-[#141117fa] text-muted hover:border-accent aria-pressed:border-accent/50 aria-pressed:text-accent motion-reduce:hidden">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        {enabled ? <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/> : <path d="m16 10 5 5m0-5-5 5"/>}
      </svg>
    </button>
  );
}
