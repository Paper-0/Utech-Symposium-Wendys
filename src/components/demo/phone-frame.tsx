"use client";
import { motion } from "motion/react";

// Scripted WhatsApp conversation for the tour (the real flow runs at /api/whatsapp)
const CHAT: { me: boolean; text: string }[] = [
  { me: true, text: "Hi! 2 Yaad Double and a chocolate Chill for pickup at Half Way Tree" },
  { me: false, text: "Got it, Kemar! 2× Yaad Double, 1× Chocolate Chill at Half Way Tree.\n*Total: J$3,550*\nReply YES to confirm." },
  { me: true, text: "YES" },
  { me: false, text: "✅ Order confirmed! The kitchen has it now. Pickup in about 15 min.\nTrack it live: jamwendy.app/orders/…" },
  { me: false, text: "🍔 Your order is ready for pickup! See you at the counter." },
];

export default function PhoneFrame() {
  return (
    <motion.div initial={{ opacity: 0, y: 40, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: 40 }}
      className="w-72 shrink-0 rounded-[2.5rem] bg-stone-950 p-3 shadow-2xl ring-4 ring-stone-800">
      <div className="overflow-hidden rounded-[2rem] bg-[#efe7de]">
        <div className="flex items-center gap-2 bg-[#075e54] px-4 py-3 text-white">
          <span className="grid size-8 place-items-center rounded-full bg-brand text-[10px] font-extrabold">JW</span>
          <div className="leading-tight"><p className="text-sm font-bold">JamWendy Burgers</p><p className="text-[10px] text-white/70">AI assistant · online</p></div>
        </div>
        <div className="flex h-[380px] flex-col gap-2 overflow-hidden p-3">
          {CHAT.map((m, i) => (
            <motion.p key={i} initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.4 + i * 1.1 }}
              className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-1.5 text-[12px] leading-snug text-stone-900 shadow-sm ${m.me ? "self-end rounded-tr-sm bg-[#dcf8c6]" : "self-start rounded-tl-sm bg-white"}`}>
              {m.text}
            </motion.p>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
