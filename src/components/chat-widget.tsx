"use client";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Plus, Send, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { sendChat } from "@/app/actions/chat";
import type { BotItem } from "@/lib/assistant";
import { jmd } from "@/lib/types";
import { useCart } from "./cart/cart-provider";

type Msg = { role: "user" | "assistant"; content: string; items?: BotItem[] };
const HELLO: Msg = { role: "assistant", content: "Wah gwaan! I'm the Wellburger helper. Ask me about the menu, deals, allergens or store hours." };
const CHIPS = ["Feed 3 under J$4,000", "What's dairy-free?", "Any deals today?", "When does Half Way Tree open?"];

// Tiny formatter: **bold** and line breaks only
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
        p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : <Fragment key={i}>{p.replace(/^\s*[*-] /gm, "• ")}</Fragment>)}
    </>
  );
}

export default function ChatWidget() {
  const path = usePathname();
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [input, setInput] = useState("");
  const [pending, start] = useTransition();
  const sid = useRef("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sid.current = localStorage.getItem("wj-chat-id") ?? crypto.randomUUID();
    localStorage.setItem("wj-chat-id", sid.current);
    try {
      const saved = sessionStorage.getItem("wj-chat");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore this tab's conversation
      if (saved) setMsgs(JSON.parse(saved));
    } catch {}
    // The Phase 9 tour can open/close the chat: window.dispatchEvent(new CustomEvent("wj-chat", { detail: true }))
    const h = (e: Event) => setOpen((e as CustomEvent<boolean>).detail ?? true);
    window.addEventListener("wj-chat", h);
    return () => window.removeEventListener("wj-chat", h);
  }, []);
  useEffect(() => {
    sessionStorage.setItem("wj-chat", JSON.stringify(msgs.slice(-20)));
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, pending]);

  if (path.startsWith("/crew") || path.startsWith("/manager")) return null;

  const send = (text: string) => {
    const t = text.trim();
    if (!t || pending) return;
    const next = [...msgs, { role: "user" as const, content: t }];
    setMsgs(next);
    setInput("");
    start(async () => {
      const r = await sendChat(sid.current, next.filter((m) => m !== HELLO).map(({ role, content }) => ({ role, content })));
      setMsgs((m) => [...m, { role: "assistant", content: r.reply, items: r.items }]);
    });
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            data-tour="chatbot-panel"
            role="dialog"
            aria-label="Chat with the Wellburger assistant"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="fixed inset-x-3 bottom-24 z-40 flex h-[70vh] max-h-[600px] flex-col overflow-hidden rounded-card bg-white shadow-2xl ring-1 ring-black/10 sm:left-auto sm:right-5 sm:w-96"
          >
            <header className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
              <Sparkles className="size-5" />
              <div className="flex-1">
                <p className="font-display font-bold leading-tight">Wellburger helper</p>
                <p className="text-xs text-white/80">AI assistant · answers from today&apos;s menu</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1.5 hover:bg-white/15"><X className="size-5" /></button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-cream/60 p-4" aria-live="polite">
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={m.role === "user" ? "flex justify-end" : ""}>
                  <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm ${m.role === "user" ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm bg-white shadow-sm"}`}>
                    <Rich text={m.content} />
                  </div>
                  {!!m.items?.length && (
                    <div className="mt-2 space-y-1.5">
                      {m.items.map((it) => (
                        <div key={it.slug} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-sm shadow-sm">
                          <span className="min-w-0">
                            <span className="block truncate font-bold">{it.qty > 1 && `${it.qty}× `}{it.name}</span>
                            <span className="text-xs text-ink/60">{jmd(it.price_jmd)} · {it.calories} cal</span>
                          </span>
                          {it.slug === "build-your-own" ? (
                            <Link href="/build" className="shrink-0 rounded-pill bg-brand px-3 py-1 text-xs font-bold text-white">Build it</Link>
                          ) : (
                            <button
                              onClick={(e) => add({ slug: it.slug, name: it.name, unit_jmd: it.price_jmd, calories: it.calories, qty: it.qty, extras: [], extraNames: [] }, e.currentTarget)}
                              className="flex shrink-0 items-center gap-1 rounded-pill bg-brand px-3 py-1 text-xs font-bold text-white active:scale-95"
                            >
                              <Plus className="size-3" /> {it.qty > 1 ? `Add ${it.qty}` : "Add to cart"}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
              {pending && (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm" aria-label="Assistant is typing">
                  {[0, 1, 2].map((d) => (
                    <motion.span key={d} className="size-2 rounded-full bg-brand/70" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />
                  ))}
                </div>
              )}
              {msgs.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {CHIPS.map((c) => (
                    <button key={c} onClick={() => send(c)} className="rounded-pill bg-white px-3 py-1.5 text-xs font-bold text-brand ring-1 ring-brand/30 hover:bg-brand hover:text-white">{c}</button>
                  ))}
                </div>
              )}
              <div ref={end} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-black/5 p-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Ask about the menu…"
                className="flex-1 rounded-pill bg-cream px-4 py-2 text-sm outline-none ring-brand focus:ring-2"
              />
              <button type="submit" disabled={pending || !input.trim()} aria-label="Send" className="grid size-10 place-items-center rounded-full bg-brand text-white disabled:opacity-40">
                <Send className="size-4" />
              </button>
            </form>
            <p className="bg-white pb-2 text-center text-[10px] text-ink/40">AI can make mistakes. Check allergens with staff.</p>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        data-tour="chatbot"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Chat with us"}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-brand text-white shadow-xl shadow-brand/40"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? "x" : "c"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
            {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  );
}
