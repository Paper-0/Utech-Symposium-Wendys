"use client";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize, MonitorPlay, Pause, Play, RotateCcw, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { resetDemoStore, simulateWhatsAppOrder } from "@/lib/demo-store";
import { STEPS } from "./tour-steps";
import PhoneFrame from "./phone-frame";

type Box = { top: number; left: number; width: number; height: number };
const PAD = 8;
const KEY = "wj-tour";
const SAMPLE = { slug: "yaad-single", name: "Yaad Single", unit_jmd: 1150, calories: 590, extras: [], extraNames: [] };
const EDGE = "flex items-center gap-1 rounded-pill bg-white/10 px-3 py-1 font-bold hover:bg-white/20";

const toggleFullscreen = () =>
  document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : document.documentElement.requestFullscreen().catch(() => {});

/** Demo banner + custom guided tour (no library) + presentation mode. Shown while the bottom "Demo mode" switch is on. */
export default function DemoBar() {
  const router = useRouter();
  const path = usePathname();
  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  const [present, setPresent] = useState(false);
  const [auto, setAuto] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  const lastNav = useRef(-1);

  const step = STEPS[idx];
  const onRoute = path === step.route || (!!step.match && path.startsWith(step.match));

  // Survive full reloads mid-tour
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore tour state once
      if (s?.active) { setActive(true); setIdx(Math.min(s.idx ?? 0, STEPS.length - 1)); setPresent(!!s.present); }
    } catch {}
  }, []);
  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify({ active, idx, present }));
  }, [active, idx, present]);

  const start = useCallback((withPresent: boolean) => {
    setIdx(0); setActive(true); setPresent(withPresent);
  }, []);
  const stop = useCallback(() => {
    setActive(false); setAuto(false); setPresent(false);
    window.dispatchEvent(new CustomEvent("wj-chat", { detail: false }));
  }, []);
  useEffect(() => {
    const h = () => start(false);
    window.addEventListener("wj-tour-start", h);
    return () => window.removeEventListener("wj-tour-start", h);
  }, [start]);
  const go = useCallback((d: number) => setIdx((i) => Math.max(0, Math.min(STEPS.length - 1, i + d))), []);

  // Step side-effects: open/close chat, sample cart item, the WhatsApp order from the phone script.
  // Navigate only when the step changes, so presenters can click around (e.g. pay at checkout) mid-tour.
  useEffect(() => {
    if (!active) { lastNav.current = -1; return; }
    if (step.action === "fill-cart") window.dispatchEvent(new CustomEvent("wj-cart-demo", { detail: SAMPLE }));
    if (step.action === "phone") simulateWhatsAppOrder();
    window.dispatchEvent(new CustomEvent("wj-chat", { detail: step.action === "open-chat" }));
    if (lastNav.current !== idx) {
      lastNav.current = idx;
      if (!onRoute) router.push(step.route);
    }
  }, [active, idx, step, onRoute, router]);

  // Find the data-tour element, scroll it into view, keep the spotlight on it
  useEffect(() => {
    if (!active || !step.tourId || !onRoute) return;
    let el: Element | null = null, scrolled = false, tries = 0;
    const t = setInterval(() => {
      el ??= document.querySelector(`[data-tour="${step.tourId}"]`);
      if (!el) { if (++tries === 25) setBox(null); return; }
      if (!scrolled) { el.scrollIntoView({ behavior: "smooth", block: "center" }); scrolled = true; }
      const r = el.getBoundingClientRect();
      setBox((b) => (b && b.top === r.top && b.left === r.left && b.width === r.width && b.height === r.height ? b
        : { top: r.top, left: r.left, width: r.width, height: r.height }));
    }, 150);
    return () => clearInterval(t);
  }, [active, step, onRoute]);

  // Keyboard: P present · ←/→ step · F fullscreen · A auto-play · Esc exit
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select, [contenteditable=true]")) return;
      const k = e.key.toLowerCase();
      if (k === "p") { if (active) setPresent((p) => !p); else start(true); return; }
      if (!active) return;
      if (k === "arrowright" || k === "pagedown") { e.preventDefault(); go(1); }
      else if (k === "arrowleft" || k === "pageup") { e.preventDefault(); go(-1); }
      else if (k === "f") toggleFullscreen();
      else if (k === "a") setAuto((a) => !a);
      else if (k === "escape") stop();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, start, stop, go]);

  // Auto-play: next step every ~10 s
  useEffect(() => {
    if (!active || !auto) return;
    const t = setTimeout(() => (idx < STEPS.length - 1 ? setIdx(idx + 1) : setAuto(false)), 10_000);
    return () => clearTimeout(t);
  }, [active, auto, idx]);

  // Back to the starting sample data (orders, points, spin, deals), empty cart and chat.
  const reset = () => {
    resetDemoStore();
    localStorage.removeItem("wj-cart");
    sessionStorage.removeItem("wj-chat");
    window.location.reload();
  };

  const spot = active && step.tourId && onRoute && step.action !== "phone" ? box : null;
  const captionTop = !!spot && spot.top + spot.height / 2 > (typeof window !== "undefined" ? window.innerHeight : 800) * 0.55;
  const big = present;

  const caption = (
    <motion.div key={idx} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className={`pointer-events-auto rounded-2xl bg-white text-ink shadow-2xl ring-1 ring-black/10 ${big ? "w-[min(92vw,56rem)] p-7" : "w-[min(92vw,30rem)] p-5"}`}>
      <div className="flex items-center gap-2">
        <span className="rounded-pill bg-brand px-2.5 py-0.5 text-xs font-extrabold text-white">{idx + 1} / {STEPS.length}</span>
        {auto && <span className="text-xs font-bold text-brand">Auto-play</span>}
        <button onClick={stop} aria-label="End tour" className="ml-auto rounded-full p-1 hover:bg-black/5"><X className="size-4" /></button>
      </div>
      <h3 className={`mt-2 font-display font-extrabold leading-tight ${big ? "text-4xl" : "text-xl"}`}>{step.title}</h3>
      <p className={`mt-2 text-ink/75 ${big ? "text-2xl leading-snug" : "text-sm"}`}>{step.text}</p>
      <div className="mt-4 flex items-center gap-2">
        <button onClick={() => go(-1)} disabled={idx === 0} className="flex items-center gap-1 rounded-pill px-3 py-2 text-sm font-bold ring-1 ring-black/10 disabled:opacity-30"><ChevronLeft className="size-4" />Back</button>
        <button onClick={() => (idx === STEPS.length - 1 ? stop() : go(1))} className="flex items-center gap-1 rounded-pill bg-brand px-4 py-2 text-sm font-bold text-white">
          {idx === STEPS.length - 1 ? "Finish" : "Next"}<ChevronRight className="size-4" />
        </button>
        <button onClick={() => setAuto((a) => !a)} aria-label="Toggle auto-play" className="rounded-full p-2 ring-1 ring-black/10">{auto ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
        {big && <span className="ml-auto text-xs text-ink/45">← → step · A auto · F fullscreen · Esc exit</span>}
      </div>
    </motion.div>
  );

  return (
    <>
      <div className="relative z-50 flex flex-wrap items-center gap-2 bg-ink px-4 py-2 text-sm text-white">
        <span className="font-display font-extrabold">🎬 Demo mode</span>
        <span className="hidden text-white/60 md:inline">No login needed · sample data in this browser · you&apos;re a Silver member and the store manager</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button onClick={() => (active ? stop() : start(false))} className="rounded-pill bg-brand px-3 py-1 font-bold">{active ? "End tour" : "Start tour"}</button>
          <button onClick={() => (active ? setPresent((p) => !p) : start(true))} className={EDGE}>
            <MonitorPlay className="size-4" /> Present <kbd className="rounded bg-white/15 px-1 text-[10px]">P</kbd>
          </button>
          <button onClick={toggleFullscreen} aria-label="Fullscreen" className="rounded-pill bg-white/10 px-2 py-1 hover:bg-white/20"><Maximize className="size-4" /></button>
          <button onClick={reset} className={EDGE}><RotateCcw className="size-4" /> Reset demo</button>
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <>
            {!onRoute ? null : spot ? (
              <motion.div key="spot" aria-hidden
                className="pointer-events-none fixed z-[70] rounded-2xl ring-4 ring-accent"
                style={{ boxShadow: "0 0 0 9999px rgba(20,12,10,0.62)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, top: spot.top - PAD, left: spot.left - PAD, width: spot.width + PAD * 2, height: spot.height + PAD * 2 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 170, damping: 24 }} />
            ) : (
              <motion.div key="dim" aria-hidden className="pointer-events-none fixed inset-0 z-[70] bg-[rgba(20,12,10,0.62)]"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            )}

            {step.action === "phone" || !spot ? (
              <div key="center" className="pointer-events-none fixed inset-0 z-[80] flex flex-col items-center justify-center gap-6 p-4 lg:flex-row">
                {step.action === "phone" && <PhoneFrame />}
                <AnimatePresence mode="wait">{caption}</AnimatePresence>
              </div>
            ) : (
              <div key="edge" className={`pointer-events-none fixed inset-x-0 z-[80] flex justify-center px-4 ${captionTop ? "top-4" : "bottom-6"}`}>
                <AnimatePresence mode="wait">{caption}</AnimatePresence>
              </div>
            )}
          </>
        )}
      </AnimatePresence>
    </>
  );
}
