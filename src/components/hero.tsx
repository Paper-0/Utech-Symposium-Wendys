"use client";
import { motion } from "motion/react";
import Logo from "./logo";
import { ArrowRight, Flame } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "./ui/basic";
import TryDemo from "./demo/try-demo";

// Hero: bold headline + pill CTAs on red, big rounded photo panel.
// Optional: drop a food photo you have rights to at public/brand/hero.jpg (illustrated burger until then).
function HeroPhoto() {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  return failed ? (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-gradient-to-br from-accent to-[#ff9f1c]">
      <motion.div aria-hidden className="absolute size-[140%] rounded-full bg-[repeating-conic-gradient(rgba(255,255,255,0.18)_0deg_10deg,transparent_10deg_20deg)]"
        animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} />
      <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="relative">
        <Logo className="size-56 drop-shadow-2xl sm:size-64" title="JamWendy burger" />
      </motion.div>
    </div>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src="/brand/hero.jpg" alt="JamWendy burger and fries" onError={() => setFailed(true)} className="size-full object-cover" />
  );
}

export default function Hero() {
  return (
    <section data-tour="hero" className="relative overflow-hidden bg-brand text-white">
      <motion.div aria-hidden className="absolute -left-24 -top-24 size-80 rounded-full bg-white/10"
        animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 6, repeat: Infinity }} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-[1.05fr_1fr] md:py-20">
        <div>
          <motion.span initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1 rounded-pill bg-white/15 px-3 py-1 text-sm font-bold">
            <Flame className="size-4" /> Flame-grilled, yaad style*
          </motion.span>
          <motion.h1 initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1, type: "spring", stiffness: 180, damping: 20 }}
            className="mt-4 font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-7xl">
            Hot &amp; juicy,<br /><span className="text-accent">yaad</span> style.
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-5 max-w-md text-lg text-white/90">
            Order ahead on the web or WhatsApp, skip the line, and earn points on every bite.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/menu" className="bg-white !text-brand shadow-lg shadow-black/10 hover:bg-cream">
              Order now <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="/rewards" className="bg-ink shadow-none hover:bg-black">Rewards</ButtonLink>
            <TryDemo />
          </motion.div>
          <p className="mt-6 text-xs text-white/60">*Concept copy for a student demo.</p>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.92, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.2, type: "spring", stiffness: 120, damping: 18 }}
          className="relative">
          <div className="aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl ring-4 ring-white/20"><HeroPhoto /></div>
          <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.7, type: "spring" }}
            className="absolute -bottom-6 -left-6 grid size-28 place-items-center rounded-full bg-white p-2 shadow-xl sm:size-32">
            <Logo className="size-full" title="JamWendy Burgers" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
