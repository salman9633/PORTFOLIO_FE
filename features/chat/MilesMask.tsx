import { motion, useReducedMotion } from "framer-motion";

export default function MilesMask() {
  const reduced = useReducedMotion();
  const openEye = "M9 23 C22 26 33 39 31 52 Q27 64 18 57 C10 50 7 34 9 23Z";
  const narrowedEye = "M9 32 C22 36 31 43 31 50 Q27 54 18 48 C12 44 9 38 9 32Z";
  return (
    <svg aria-hidden="true" viewBox="0 0 72 88" className="h-14 w-auto shrink-0">
      <defs>
        <radialGradient id="miles-lens">
          <stop stopColor="#fff"/>
          <stop offset="1" stopColor="#c3eaff"/>
        </radialGradient>
      </defs>
      <path d="M36 2C15 2 3 16 3 38C3 60 21 86 36 86S69 60 69 38C69 16 57 2 36 2Z"
        className="fill-[#08090d] stroke-[#484955]" strokeWidth="1.5"/>
      {[false, true].map(mirror => (
        <g key={String(mirror)} transform={mirror ? "translate(72 0) scale(-1 1)" : undefined}>
          <path d="M36 3V86M17 8L31 46L21 78M5 25L35 45L10 61M36 4Q29 15 18 10Q18 21 7 21M36 17Q30 26 22 22L16 32M36 32Q33 38 28 34M36 47L29 51M36 59Q30 57 26 62L16 69M36 70Q27 67 23 73M36 79L29 80"
            className="fill-none stroke-[#49404c]" strokeWidth="1.1"/>
          <motion.path initial={{ d: openEye }} animate={{ d: reduced ? openEye : [openEye, narrowedEye, narrowedEye, openEye] }}
            transition={{ duration: .76, times: [0, .28, .55, 1], ease: "easeInOut", delay: 3, repeat: Infinity, repeatDelay: 5 }}
            fill="url(#miles-lens)" className="stroke-[#ed2343]" strokeWidth="3.8" strokeLinejoin="round"/>
        </g>
      ))}
    </svg>
  );
}
