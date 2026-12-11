"use client";
import { motion } from "motion/react";
import { ArrowRight, Flame } from "lucide-react";
import { ButtonLink } from "./ui/basic";
import TryDemo from "./demo/try-demo";

const words = ["Fresh.", "Hot.", "Yaad-hungry."];

export default function Hero() {
  return (
    <section data-tour="hero" className="relative overflow-hidden bg-brand text-white">
      <motion.div
        aria-hidden
        className="absolute -right-24 -top-24 size-80 rounded-full bg-white/10"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
      <motion.div
        aria-hidden
        className="absolute -bottom-32 -left-20 size-72 rounded-full bg-accent/20"
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-1 rounded-pill bg-white/15 px-3 py-1 text-sm font-bold"
        >
          <Flame className="size-4" /> Fresh beef, never frozen
        </motion.span>
        <h1 className="mt-4 font-display text-5xl font-extrabold leading-[1.05] sm:text-7xl">
          {words.map((w, i) => (
            <motion.span
              key={w}
              className="block"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.15, type: "spring", stiffness: 200, damping: 20 }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <motion.p
          className="mt-4 max-w-md text-lg text-white/90"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          Order ahead, skip the line and collect points on every bite. Your Wendy&apos;s, now with a little AI magic.
        </motion.p>
        <motion.div
          className="mt-8 flex flex-wrap gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
        >
          <ButtonLink href="/menu" variant="secondary" className="!ring-white">
            See the menu <ArrowRight className="size-4" />
          </ButtonLink>
          <ButtonLink href="#deals" className="bg-ink hover:bg-black shadow-none">
            Today&apos;s deals
          </ButtonLink>
          <TryDemo />
        </motion.div>
      </div>
    </section>
  );
}
