"use client";
// Speaker-notes window for Presenter mode. Follows the main window over a BroadcastChannel; never shared on screen.
import { ChevronLeft, ChevronRight, Hand, MousePointerClick, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PRESENTATION, PRESENTERS, TOTAL_SECS, speakerName, speakerSecs, type Speaker } from "./present-steps";
import { CHANNEL, type PresentCmd, type PresentState } from "./present-sync";

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
const SPEAKERS: Speaker[] = [1, 2, 3, 4, 5];

export default function PresenterNotes() {
  const [st, setSt] = useState<PresentState | null>(null);
  const [now, setNow] = useState(0);
  const chan = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const c = new BroadcastChannel(CHANNEL);
    chan.current = c;
    c.onmessage = (e: MessageEvent<PresentState>) => { if (e.data?.type === "state") setSt(e.data); };
    c.postMessage({ type: "hello" } satisfies PresentCmd);
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => { c.close(); clearInterval(t); };
  }, []);

  const send = (m: PresentCmd) => chan.current?.postMessage(m);
  const live = !!st?.active && st.mode === "present";

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!live) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); send({ type: "go", d: 1 }); }
      if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); send({ type: "go", d: -1 }); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [live]);

  const idx = live ? Math.min(st.idx, PRESENTATION.length - 1) : 0;
  const step = PRESENTATION[idx];
  const next = PRESENTATION[idx + 1];
  const who = PRESENTERS[step.speaker];
  const total = live && now ? (now - st.startedAt) / 1000 : 0;
  const inStep = live && now ? (now - st.stepAt) / 1000 : 0;
  const over = inStep > step.secs;

  return (
    <div className="min-h-screen bg-stone-950 text-white">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-white/10 bg-stone-950/95 px-5 py-3 backdrop-blur">
        <p className="font-display font-extrabold">Presenter notes</p>
        {live ? (
          <>
            <span className="rounded-pill bg-white/10 px-2.5 py-0.5 text-sm font-bold">{idx + 1} / {PRESENTATION.length}</span>
            <span className="ml-auto text-sm text-white/60">Total <b className="font-mono text-white">{mmss(total)}</b> / {mmss(TOTAL_SECS)}</span>
            <span className={`rounded-pill px-2.5 py-0.5 font-mono text-sm font-bold ${over ? "bg-amber-400 text-stone-950" : "bg-white/10"}`}>{mmss(inStep)} / {mmss(step.secs)}</span>
          </>
        ) : (
          <span className="ml-auto text-sm text-white/60">Not presenting</span>
        )}
      </header>

      {live ? (
        <main className="space-y-5 p-5">
          <div className="rounded-2xl p-4" style={{ background: who.color }}>
            <p className="text-xs font-bold uppercase tracking-widest text-white/80">Speaking now</p>
            <p className="font-display text-3xl font-extrabold">{speakerName(step.speaker)}</p>
            <p className="text-white/90">{who.part} · about {mmss(speakerSecs(step.speaker))} total</p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">{step.slide ? "Slide" : "Live demo"}</p>
            <h1 className="font-display text-2xl font-extrabold">{step.title}</h1>
          </div>

          <ul className="space-y-3 text-xl leading-snug">
            {step.say.map((s) => <li key={s} className="flex gap-3"><span className="mt-2.5 size-2 shrink-0 rounded-full" style={{ background: who.color }} />{s}</li>)}
          </ul>

          {step.doNext && (
            <p className="flex gap-3 rounded-xl bg-accent/15 p-4 text-lg text-accent ring-1 ring-accent/40">
              <MousePointerClick className="mt-1 size-5 shrink-0" /><span><b>Do:</b> {step.doNext}</span>
            </p>
          )}

          {next ? (
            <p className={`flex items-center gap-3 rounded-xl p-4 ${next.speaker !== step.speaker ? "bg-white text-stone-950" : "bg-white/5 text-white/70"}`}>
              {next.speaker !== step.speaker && <Hand className="size-5 shrink-0" />}
              <span>
                {next.speaker !== step.speaker && <b>Hand over to {speakerName(next.speaker)}. </b>}
                Next: {idx + 2}. {next.title}
              </span>
            </p>
          ) : (
            <p className="rounded-xl bg-white/5 p-4 text-white/70">Last step: take questions. End the presentation when Q&amp;A starts.</p>
          )}

          <div className="flex gap-2">
            <button onClick={() => send({ type: "go", d: -1 })} disabled={idx === 0} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-white/10 py-4 font-bold disabled:opacity-30"><ChevronLeft className="size-5" /> Back</button>
            <button onClick={() => send({ type: "go", d: 1 })} disabled={!next} className="flex flex-[2] items-center justify-center gap-1 rounded-xl bg-brand py-4 text-lg font-bold disabled:opacity-30">Next <ChevronRight className="size-5" /></button>
            <button onClick={() => send({ type: "stop" })} aria-label="End presentation" className="rounded-xl bg-white/10 px-4"><Square className="size-5" /></button>
          </div>
          <p className="text-center text-xs text-white/40">← → or a clicker work in this window too. Share only the main window.</p>
        </main>
      ) : (
        <main className="p-5">
          <p className="rounded-xl bg-white/5 p-4 text-white/80">
            Waiting for the presentation. In the main window, click <b>Presenter mode</b> in the footer, or press <b>P</b> with demo mode on.
            This window then follows along. Until then, use the script below to rehearse.
          </p>
        </main>
      )}

      <section className="border-t border-white/10 p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-white/50">Full script · click a step to jump</p>
        {SPEAKERS.map((sp) => (
          <div key={sp} className="mt-4">
            <p className="font-display font-extrabold" style={{ color: PRESENTERS[sp].color }}>{speakerName(sp)} · {PRESENTERS[sp].part} · {mmss(speakerSecs(sp))}</p>
            <ol className="mt-1 space-y-1">
              {PRESENTATION.map((s, i) => s.speaker === sp && (
                <li key={i}>
                  <button onClick={() => live && send({ type: "goto", idx: i })} disabled={!live}
                    className={`w-full rounded-lg px-3 py-1.5 text-left text-sm ${live && i === idx ? "bg-white/15 font-bold" : "hover:bg-white/5"} disabled:cursor-default`}>
                    {i + 1}. {s.title} <span className="text-white/40">· {s.slide ? "slide" : "demo"} · {mmss(s.secs)}</span>
                  </button>
                  {!live && <ul className="mb-2 ml-6 list-disc space-y-0.5 text-sm text-white/70">{s.say.map((x) => <li key={x}>{x}</li>)}</ul>}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
    </div>
  );
}
