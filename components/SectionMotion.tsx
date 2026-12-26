"use client";

import { motion } from "framer-motion";

export const ease = [0.2, 0.7, 0.2, 1] as const;

export function Stagger({ children, className, amount = 0.25 }: {
  children: React.ReactNode;
  className?: string;
  amount?: number;
}) {
  return (
    <motion.div variants={stagger} initial="hidden" whileInView="show"
      viewport={{ once: true, amount }} className={className}>
      {children}
    </motion.div>
  );
}

export function Heading({ children }: { children: React.ReactNode }) {
  // The wrapper is what the scroll observer watches; the heading slides up inside it.
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      className="mt-[23px] mb-7 overflow-hidden compact:mb-11"
    >
      <motion.h2
        variants={{
          hidden: { y: "105%" },
          show: { y: 0, transition: { duration: 0.7, ease } },
        }}
        className="text-[clamp(46px,5.5vw,105px)] font-bold leading-[1.05] tracking-[-.065em]"
      >
        {children}
      </motion.h2>
    </motion.div>
  );
}

// Stagger helpers
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
export const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};
