"use client";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Maximize, MonitorPlay, NotebookText, Pause, Play, RotateCcw, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { resetDemoStore, simulateWhatsAppOrder } from "@/lib/demo-store";
import { STEPS } from "./tour-steps";
import { PRESENTATION, type BaseStep } from "./present-steps";
import { CHANNEL, TOUR_KEY, openNotesWindow, type Mode, type PresentCmd, type PresentState } from "./present-sync";
import PhoneFrame from "./phone-frame";
import Slide from "./slides";

type Box = { top: number; left: number; width: number; height: number };
const PAD = 8;
const SAMPLE = { slug: "yaad-single", name: "Yaad Single", unit_jmd: 1150, calories: 590, extras: [], extraNames: [] };
const EDGE = "flex items-center gap-1 rounded-pill bg-white/10 px-3 py-1 font-bold hover:bg-white/20";
const CTRL = "flex items-center gap-1 rounded-pill px-3 py-2 text-sm font-bold ring-1 ring-black/10 disabled:opacity-30";

const toggleFullscreen = () =>
  document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : document.documentElement.requestFullscreen().catch(() => {});

/** Demo banner + guided tour + Presenter mode. Hidden in the speaker-notes window (/present/...). */
export default function DemoBar() {
  const path = usePathname();
  if (path.startsWith("/present")) return null;
  return <DemoBarInner />;
}

/** Tour = short visitor walkthrough. Present = slides + demo + speaker notes in a second window. */
function DemoBarInner() {
  const router = useRouter();
  const path = usePathname();
  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<Mode>("tour");
  const [auto, setAuto] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [box, setBox] = useState<Box | null>(null);
  const lastNav = useRef(-1);
  const startedAt = useRef(0);
  const stepAt = useRef(0);
  const chan = useRef<BroadcastChannel | null>(null);
  const snapshot = useRef<PresentState | null>(null);
  const onCmd = useRef<(m: PresentCmd) => void>(() => {});

  const present = mode === "present";
  const steps: BaseStep[] = present ? PRESENTATION : STEPS;
  const step = steps[Math.min(idx, steps.length - 1)];
  const onRoute = !step.route || path === step.route || (!!step.match && path.startsWith(step.match));

  // Notes-window channel (created first so the first state broadcast reaches it)
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const c = new BroadcastChannel(CHANNEL);
    chan.current = c;
    c.onmessage = (e: MessageEvent<PresentCmd>) => onCmd.current(e.data);
    return () => { c.close(); chan.current = null; };
  }, []);

  // Survive full reloads mid-tour (and the footer's Presenter mode button, which sets this before turning demo mode on)
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(TOUR_KEY) ?? "null");
      if (s?.active) {
        const m: Mode = s.mode === "present" ? "present" : "tour";
        startedAt.current = s.startedAt ?? Date.now();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restore tour state once
        setActive(true); setMode(m); setIdx(Math.min(s.idx ?? 0, (m === "present" ? PRESENTATION : STEPS).length - 1));
      }
    } catch {}
  }, []);
  useEffect(() => {
    sessionStorage.setItem(TOUR_KEY, JSON.stringify({ active, idx, mode, startedAt: startedAt.current }));
  }, [active, idx, mode]);

  // Tell the notes window where we are
  useEffect(() => { stepAt.current = Date.now(); }, [active, idx, mode]);
  useEffect(() => {
    const s: PresentState = { type: "state", active, mode, idx, startedAt: startedAt.current, stepAt: stepAt.current };
    snapshot.current = s;
    chan.current?.postMessage(s);
  }, [active, idx, mode]);

  // Hide the bottom demo switch while presenting (cleaner recording)
  useEffect(() => {
    const el = document.documentElement;
    if (active && present) el.dataset.presenting = "1"; else delete el.dataset.presenting;
    return () => { delete el.dataset.presenting; };
  }, [active, present]);

  const start = useCallback((m: Mode) => {
    startedAt.current = Date.now();
    setIdx(0); setMode(m); setActive(true); setCaptions(true);
    if (m === "present") openNotesWindow();
  }, []);
  const stop = useCallback(() => {
    setActive(false); setAuto(false);
    window.dispatchEvent(new CustomEvent("wj-chat", { detail: false }));
  }, []);
  const go = useCallback((d: number) => setIdx((i) => Math.max(0, Math.min(steps.length - 1, i + d))), [steps.length]);

  useEffect(() => {
    onCmd.current = (m) => {
      if (m.type === "hello" && snapshot.current) chan.current?.postMessage(snapshot.current);
      if (!active || !present) return;
      if (m.type === "go") go(m.d);
      else if (m.type === "goto") setIdx(Math.max(0, Math.min(steps.length - 1, m.idx)));
      else if (m.type === "stop") stop();
    };
  }, [active, present, go, stop, steps.length]);

  useEffect(() => {
    const tour = () => start("tour");
    const pres = () => start("present");
    window.addEventListener("wj-tour-start", tour);
    window.addEventListener("wj-present-start", pres);
    return () => { window.removeEventListener("wj-tour-start", tour); window.removeEventListener("wj-present-start", pres); };
  }, [start]);

  // Step side-effects: open/close chat, sample cart item, the WhatsApp order from the phone script.
  // Navigate only when the step changes, so presenters can click around (e.g. pay at checkout) mid-tour.
  useEffect(() => {
    if (!active) { lastNav.current = -1; return; }
    if (step.action === "fill-cart") window.dispatchEvent(new CustomEvent("wj-cart-demo", { detail: SAMPLE }));
    if (step.action === "phone") simulateWhatsAppOrder();
    window.dispatchEvent(new CustomEvent("wj-chat", { detail: step.action === "open-chat" }));
    if (lastNav.current !== idx) {
      lastNav.current = idx;
      if (!onRoute && step.route) router.push(step.route);
    }
  }, [active, idx, step, onRoute, router]);

  // Find the data-tour element, scroll it into view, keep the spotlight on it
  useEffect(() => {
    if (!active || !step.tourId || !onRoute || step.slide) return;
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

  // Keyboard: P present · ←/→ step · F fullscreen · A auto-play · C captions · N notes · Esc exit
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select, [contenteditable=true]")) return;
      const k = e.key.toLowerCase();
      if (k === "p") { if (active && present) openNotesWindow(); else start("present"); return; }
      if (!active) return;
      if (k === "arrowright" || k === "pagedown") { e.preventDefault(); go(1); }
      else if (k === "arrowleft" || k === "pageup") { e.preventDefault(); go(-1); }
      else if (k === "f") toggleFullscreen();
      else if (k === "a") setAuto((a) => !a);
      else if (k === "c" && present) setCaptions((c) => !c);
      else if (k === "n" && present) openNotesWindow();
      else if (k === "escape") stop();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, present, start, stop, go]);

  // Auto-play: next step every ~10 s
  useEffect(() => {
    if (!active || !auto) return;
    const t = setTimeout(() => (idx < steps.length - 1 ? setIdx(idx + 1) : setAuto(false)), 10_000);
    return () => clearTimeout(t);
  }, [active, auto, idx, steps.length]);

  // Back to the starting sample data (orders, points, spin, deals), empty cart and chat.
  const reset = () => {
    resetDemoStore();
    localStorage.removeItem("wj-cart");
    sessionStorage.removeItem("wj-chat");
    window.location.reload();
  };

  const spot = active && step.tourId && onRoute && step.action !== "phone" && !step.slide ? box : null;
  const captionTop = !!spot && spot.top + spot.height / 2 > (typeof window !== "undefined" ? window.innerHeight : 800) * 0.55;
  const big = present;
  const last = idx === steps.length - 1;

  const nav = (
    <div className="flex items-center gap-2">
      <button onClick={() => go(-1)} disabled={idx === 0} className={CTRL}><ChevronLeft className="size-4" />Back</button>
      <button onClick={() => (last ? stop() : go(1))} className="flex items-center gap-1 rounded-pill bg-brand px-4 py-2 text-sm font-bold text-white">
        {last ? "Finish" : "Next"}<ChevronRight className="size-4" />
      </button>
      {!present && <button onClick={() => setAuto((a) => !a)} aria-label="Toggle auto-play" className="rounded-full p-2 ring-1 ring-black/10">{auto ? <Pause className="size-4" /> : <Play className="size-4" />}</button>}
      {present && <button onClick={() => openNotesWindow()} className={CTRL} title="Open the speaker-notes window (N)"><NotebookText className="size-4" />Notes</button>}
    </div>
  );

  const caption = (
    <motion.div key={idx} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className={`pointer-events-auto rounded-2xl bg-white text-ink shadow-2xl ring-1 ring-black/10 ${big ? "w-[min(92vw,50rem)] p-6" : "w-[min(92vw,30rem)] p-5"}`}>
      <div className="flex items-center gap-2">
        <span className="rounded-pill bg-brand px-2.5 py-0.5 text-xs font-extrabold text-white">{idx + 1} / {steps.length}</span>
        {auto && <span className="text-xs font-bold text-brand">Auto-play</span>}
        {present && <button onClick={() => setCaptions(false)} aria-label="Hide captions (C)" className="ml-auto rounded-full p-1 hover:bg-black/5"><EyeOff className="size-4" /></button>}
        <button onClick={stop} aria-label="End" className={`${present ? "" : "ml-auto "}rounded-full p-1 hover:bg-black/5`}><X className="size-4" /></button>
      </div>
      <h3 className={`mt-2 font-display font-extrabold leading-tight ${big ? "text-3xl" : "text-xl"}`}>{step.title}</h3>
      <p className={`mt-2 text-ink/75 ${big ? "text-xl leading-snug" : "text-sm"}`}>{step.text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {nav}
        {big && <span className="ml-auto text-xs text-ink/45">← → step · C captions · N notes · F fullscreen · Esc end</span>}
      </div>
    </motion.div>
  );

  // Captions hidden: a small pill keeps Back/Next reachable without covering the demo
  const mini = (
    <div className="pointer-events-auto fixed bottom-5 left-5 z-[80] flex items-center gap-1 rounded-pill bg-ink/90 p-1 text-white shadow-xl">
      <button onClick={() => go(-1)} aria-label="Back" className="rounded-full p-2 hover:bg-white/10"><ChevronLeft className="size-4" /></button>
      <span className="px-1 text-xs font-bold">{idx + 1}/{steps.length}</span>
      <button onClick={() => (last ? stop() : go(1))} aria-label="Next" className="rounded-full p-2 hover:bg-white/10"><ChevronRight className="size-4" /></button>
      <button onClick={() => setCaptions(true)} aria-label="Show captions (C)" className="rounded-full p-2 hover:bg-white/10"><Eye className="size-4" /></button>
    </div>
  );

  return (
    <>
      <div className="relative z-50 flex flex-wrap items-center gap-2 bg-ink px-4 py-2 text-sm text-white">
        <span className="font-display font-extrabold">🎬 Demo mode</span>
        <span className="hidden text-white/60 md:inline">No login needed · sample data in this browser · you&apos;re a Silver member and the store manager</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button onClick={() => (active && !present ? stop() : start("tour"))} className="rounded-pill bg-brand px-3 py-1 font-bold">{active && !present ? "End tour" : "Start tour"}</button>
          <button onClick={() => (active && present ? openNotesWindow() : start("present"))} className={EDGE} title="Slides + live demo + speaker notes">
            <MonitorPlay className="size-4" /> Present <kbd className="rounded bg-white/15 px-1 text-[10px]">P</kbd>
          </button>
          <button onClick={toggleFullscreen} aria-label="Fullscreen" className="rounded-pill bg-white/10 px-2 py-1 hover:bg-white/20"><Maximize className="size-4" /></button>
          <button onClick={reset} className={EDGE}><RotateCcw className="size-4" /> Reset demo</button>
        </div>
      </div>

      <AnimatePresence>
        {active && step.slide && (
          <motion.div key="slides" className="fixed inset-0 z-[80] overflow-y-auto bg-cream"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnimatePresence mode="wait">
              <motion.div key={idx} className="min-h-full" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }}>
                <Slide id={step.slide} />
              </motion.div>
            </AnimatePresence>
            <div className="fixed bottom-4 right-4 z-[81] flex items-center gap-2 rounded-pill bg-white/90 p-1.5 pl-3 text-ink opacity-50 shadow-lg ring-1 ring-black/10 transition hover:opacity-100">
              <span className="text-xs font-extrabold">{idx + 1} / {steps.length}</span>
              {nav}
              <button onClick={stop} aria-label="End presentation" className="rounded-full p-2 hover:bg-black/5"><X className="size-4" /></button>
            </div>
          </motion.div>
        )}

        {active && !step.slide && (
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

            {present && !captions ? (
              <div key="mini">{step.action === "phone" && <div className="pointer-events-none fixed inset-0 z-[80] grid place-items-center"><PhoneFrame /></div>}{mini}</div>
            ) : step.action === "phone" || !spot ? (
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
