"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { AlertTriangle, Bot, Clock, Sparkles, TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Analytics } from "@/lib/analytics";
import { getInsights, type Insight } from "@/app/actions/manager";
import { jmd } from "@/lib/types";

// Validated palette (dataviz validator): single-series = brand red; channels = slot 1 blue / slot 2 orange
const BRAND = "#e2203d", WEB = "#257de0", WA = "#f47230", TICK = "#6b6b6b", GRID = "#ececec";
const axis = { axisLine: false, tickLine: false, tick: { fill: TICK, fontSize: 11 } } as const;
const tip = { contentStyle: { borderRadius: 12, border: "1px solid #eee", fontSize: 13 }, cursor: { fill: "rgba(0,0,0,0.04)" } };
const kJ = (v: number) => (v >= 1000 ? `J$${Math.round(v / 1000)}k` : `J$${v}`);

function Panel({ title, note, children, table, tour, className = "" }: {
  title: string; note?: string; children: ReactNode; tour?: string; className?: string;
  table?: { cols: string[]; rows: (string | number)[][] };
}) {
  return (
    <section data-tour={tour} className={`rounded-card bg-white p-5 shadow-sm ring-1 ring-black/5 ${className}`}>
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {note && <p className="text-xs text-ink/55">{note}</p>}
      <div className="mt-3">{children}</div>
      {table && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer text-xs font-bold text-ink/50">Show data</summary>
          <div className="mt-2 max-h-56 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead><tr>{table.cols.map((c) => <th key={c} className="py-1 pr-3 font-bold">{c}</th>)}</tr></thead>
              <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-black/5">{r.map((v, j) => <td key={j} className="py-1 pr-3">{v}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

function Kpi({ label, value, sub, i }: { label: string; value: string; sub?: string; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
      className="rounded-card bg-white p-5 shadow-sm ring-1 ring-black/5">
      <p className="text-sm font-bold text-ink/55">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-ink/55">{sub}</p>}
    </motion.div>
  );
}

function TimeSaved({ web, whatsapp }: { web: number; whatsapp: number }) {
  const [mins, setMins] = useState(3);
  const total = web + whatsapp;
  const saved = total * mins;
  return (
    <Panel title="Automation impact" note="Customer enquiries answered by the AI bots, last 30 days" tour="time-saved">
      <div className="grid grid-cols-3 gap-3 text-center">
        <div><p className="font-display text-2xl font-extrabold">{web}</p><p className="text-xs text-ink/55">Website chat</p></div>
        <div><p className="font-display text-2xl font-extrabold">{whatsapp}</p><p className="text-xs text-ink/55">WhatsApp</p></div>
        <div><p className="font-display text-2xl font-extrabold">{total}</p><p className="text-xs text-ink/55">Total</p></div>
      </div>
      <div className="mt-4 rounded-xl bg-cream p-4">
        <label className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <Clock className="size-4 text-brand" /> Assume
          <input type="number" min={0.5} max={30} step={0.5} value={mins} onChange={(e) => setMins(Math.max(0, +e.target.value))}
            className="w-16 rounded-lg bg-white px-2 py-1 text-center ring-1 ring-black/10" aria-label="Minutes per enquiry" />
          staff minutes per enquiry
        </label>
        <p className="mt-2 font-display text-2xl font-extrabold text-brand">
          ≈ {saved >= 60 ? `${(saved / 60).toFixed(1)} hours` : `${saved} min`} <span className="text-base text-ink">saved</span>
        </p>
        <p className="text-xs font-bold uppercase tracking-wide text-ink/50">Estimated: depends on the assumption above</p>
      </div>
    </Panel>
  );
}

function Insights() {
  const [items, setItems] = useState<Insight[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = () => start(async () => {
    setErr(null);
    const r = await getInsights();
    if (r.error) setErr(r.error); else setItems(r.insights ?? []);
  });
  return (
    <Panel title="AI insights" note="Sends aggregated numbers only (no customer data) to the AI" tour="ai-insights" className="lg:col-span-2">
      <button onClick={run} disabled={pending}
        className="inline-flex items-center gap-2 rounded-pill bg-brand px-5 py-2.5 font-display font-bold text-white shadow-md shadow-brand/25 disabled:opacity-60">
        <Sparkles className={`size-4 ${pending ? "animate-spin" : ""}`} /> {pending ? "Analysing…" : items ? "Refresh insights" : "Get AI insights"}
      </button>
      {err && <p role="alert" className="mt-3 text-sm font-bold text-brand">{err}</p>}
      {items && (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {items.map((it, i) => (
            <motion.div key={it.title + i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }}
              className="rounded-xl bg-cream p-4 ring-1 ring-brand/10">
              <p className="flex items-center gap-2 font-display font-bold"><span className="grid size-6 place-items-center rounded-full bg-brand text-xs text-white">{i + 1}</span>{it.title}</p>
              <p className="mt-1 text-sm text-ink/75">{it.detail}</p>
            </motion.div>
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-ink/45">AI suggestions are a starting point. Check them against what you see in store.</p>
    </Panel>
  );
}

export default function Dashboard({ a }: { a: Analytics }) {
  const k = a.kpis;
  const share = k.orders ? Math.round((a.channelTotals.whatsapp / k.orders) * 100) : 0;
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Manager dashboard</h1>
          <p className="text-sm text-ink/55">All stores · last 30 days · web + WhatsApp</p>
        </div>
        {a.lowStock.length > 0 && (
          <Link href="/crew/stock" className="flex items-center gap-2 rounded-pill bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900 ring-1 ring-amber-300">
            <AlertTriangle className="size-4" /> {a.lowStock.length} low-stock item{a.lowStock.length > 1 ? "s" : ""}: {a.lowStock.slice(0, 3).map((i) => i.name).join(", ")}
          </Link>
        )}
      </div>

      <div data-tour="kpis" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi i={0} label="Revenue" value={jmd(k.revenue)} />
        <Kpi i={1} label="Orders" value={k.orders.toLocaleString()} sub={`${share}% via WhatsApp`} />
        <Kpi i={2} label="Avg order value" value={jmd(k.aov)} />
        <Kpi i={3} label="Loyalty members" value={k.members.toLocaleString()} sub={`${k.redemptionRate}% have redeemed a deal`} />
      </div>

      <div data-tour="charts" className="grid gap-5 lg:grid-cols-2">
        <Panel title="Revenue by day" table={{ cols: ["Day", "Revenue"], rows: a.revenueByDay.map((d) => [d.day, jmd(d.revenue)]) }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={a.revenueByDay} barCategoryGap={2}>
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis dataKey="day" {...axis} interval="preserveStartEnd" minTickGap={24} />
              <YAxis {...axis} tickFormatter={kJ} width={48} />
              <Tooltip {...tip} formatter={(v) => [jmd(Number(v)), "Revenue"]} />
              <Bar dataKey="revenue" fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Orders by channel per day" note={`Web ${a.channelTotals.web} · WhatsApp ${a.channelTotals.whatsapp} (${share}%)`}
          table={{ cols: ["Day", "Web", "WhatsApp"], rows: a.channelByDay.map((d) => [d.day, d.web, d.whatsapp]) }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={a.channelByDay} barCategoryGap={2}>
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis dataKey="day" {...axis} interval="preserveStartEnd" minTickGap={24} />
              <YAxis {...axis} width={32} allowDecimals={false} />
              <Tooltip {...tip} />
              <Legend verticalAlign="top" height={28} iconType="circle" wrapperStyle={{ fontSize: 12, color: "#1d1917" }} />
              <Bar dataKey="web" name="Web" stackId="c" fill={WEB} stroke="#fff" strokeWidth={1} maxBarSize={16} />
              <Bar dataKey="whatsapp" name="WhatsApp" stackId="c" fill={WA} stroke="#fff" strokeWidth={1} radius={[4, 4, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Orders by hour of day" note="Jamaica time" table={{ cols: ["Hour", "Orders"], rows: a.ordersByHour.map((h) => [h.hour, h.orders]) }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={a.ordersByHour} barCategoryGap={2}>
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis dataKey="hour" {...axis} interval={1} />
              <YAxis {...axis} width={32} allowDecimals={false} />
              <Tooltip {...tip} formatter={(v) => [v, "Orders"]} />
              <Bar dataKey="orders" fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Top items by quantity" table={{ cols: ["Item", "Qty", "Revenue"], rows: a.topItems.map((i) => [i.name, i.qty, jmd(i.revenue)]) }}>
          <ResponsiveContainer width="100%" height={Math.max(160, a.topItems.length * 30)}>
            <BarChart data={a.topItems} layout="vertical" margin={{ right: 36 }} barCategoryGap={4}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" {...axis} width={150} />
              <Tooltip {...tip} formatter={(v) => [v, "Sold"]} />
              <Bar dataKey="qty" fill={BRAND} radius={[0, 4, 4, 0]} maxBarSize={18}>
                <LabelList dataKey="qty" position="right" style={{ fill: "#1d1917", fontSize: 12, fontWeight: 700 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Deal redemptions" note={`${k.redemptions} redemptions · ${k.redemptionRate}% of members have redeemed at least one deal`}
          table={{ cols: ["Deal", "Redemptions"], rows: a.deals.map((d) => [d.title, d.redemptions]) }}>
          {a.deals.length === 0 ? <p className="text-sm text-ink/55">No redemptions yet.</p> : (
            <ResponsiveContainer width="100%" height={Math.max(140, a.deals.length * 32)}>
              <BarChart data={a.deals} layout="vertical" margin={{ right: 36 }} barCategoryGap={4}>
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis type="category" dataKey="title" {...axis} width={170} />
                <Tooltip {...tip} formatter={(v) => [v, "Redeemed"]} />
                <Bar dataKey="redemptions" fill={BRAND} radius={[0, 4, 4, 0]} maxBarSize={18}>
                  <LabelList dataKey="redemptions" position="right" style={{ fill: "#1d1917", fontSize: 12, fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <TimeSaved web={a.enquiries.web} whatsapp={a.enquiries.whatsapp} />

        <Panel tour="forecast" className="lg:col-span-2"
          title={`Demand forecast: tomorrow (${a.forecast.weekday})`}
          note={`Estimated: average of the last ${a.forecast.weeksUsed} ${a.forecast.weekday}${a.forecast.weeksUsed > 1 ? "s" : ""} · about ${a.forecast.total} orders, peak around ${a.forecast.peak ?? "n/a"}`}
          table={{ cols: ["Hour", "Expected orders"], rows: a.forecast.byHour.map((h) => [h.hour, h.orders]) }}>
          <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={a.forecast.byHour} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="hour" {...axis} interval={1} />
                <YAxis {...axis} width={32} />
                <Tooltip {...tip} formatter={(v) => [v, "Expected orders (est.)"]} />
                <Bar dataKey="orders" fill={BRAND} fillOpacity={0.75} radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
            <div className="rounded-xl bg-cream p-4">
              <p className="flex items-center gap-2 font-display font-bold"><TrendingUp className="size-4 text-brand" /> Prep plan</p>
              <p className="text-xs text-ink/55">Forecast + 10% buffer. Prep to demand, not habit, to cut food waste.</p>
              <ul className="mt-2 space-y-1 text-sm">
                {a.forecast.prep.map((p) => (
                  <li key={p.name} className="flex justify-between gap-3"><span>{p.name}</span><b>{p.qty}</b></li>
                ))}
                {a.forecast.prep.length === 0 && <li className="text-ink/55">Not enough history yet.</li>}
              </ul>
            </div>
          </div>
        </Panel>

        <Insights />
      </div>
      <p className="flex items-center gap-2 text-xs text-ink/45"><Bot className="size-3.5" /> Figures from the shared Supabase database: web, WhatsApp and Crew app.</p>
    </div>
  );
}
