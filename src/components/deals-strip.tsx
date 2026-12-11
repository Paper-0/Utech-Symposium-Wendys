"use client";
import { motion } from "motion/react";
import { Tag } from "lucide-react";
import type { ReactNode } from "react";
import type { Deal } from "@/lib/types";
import { jmd } from "@/lib/types";
import { Badge } from "./ui/basic";

export function dealLabel(d: Deal) {
  if (d.discount_type === "percent") return `${d.discount_value}% off`;
  if (d.discount_type === "fixed") return `${jmd(Number(d.discount_value))} off`;
  return "Freebie";
}

type Props = { deals: Deal[]; title?: string; tour?: string; action?: ReactNode };

export default function DealsStrip({ deals, title = "Hot deals right now", tour = "deals", action }: Props) {
  return (
    <section id={tour} data-tour={tour} className="mx-auto max-w-6xl px-4 pt-10">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {action}
      </div>
      {deals.length === 0 ? (
        <p className="mt-3 text-ink/60">Deals load from Supabase. Add your keys to .env.local and run seed.sql.</p>
      ) : (
        <div className="no-scrollbar -mx-4 mt-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
          {deals.map((d, i) => (
            <motion.article
              key={d.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="w-64 shrink-0 snap-start rounded-card bg-cream p-5 ring-1 ring-brand/10"
            >
              <div className="flex items-center justify-between">
                <Badge tone="red">{dealLabel(d)}</Badge>
                <Tag className="size-4 text-brand" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold leading-tight">{d.title}</h3>
              <p className="mt-1 text-sm text-ink/70">{d.description}</p>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  );
}
