import "server-only";
import { createClient } from "./supabase/server";
import { SAMPLE_DEALS, SAMPLE_MENU } from "./sample-data";
import type { OrderLine } from "./types";

// All dashboard numbers, aggregated on the server (manager RLS). Times are Jamaica time (UTC-5, no DST).
const JM = 5 * 3600_000;
const DAY = 86_400_000;
const jm = (iso: string | number) => new Date(new Date(iso).getTime() - JM); // read with getUTC*
const dateKey = (d: Date) => d.toISOString().slice(0, 10);
const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;
const HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 7am–11pm
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Row = { created_at: string; total_jmd: number; channel: "web" | "whatsapp"; items: OrderLine[] };
type StockRow = { name: string; stock: number; low_stock_at: number; is_available: boolean };
type Input = { rows: Row[]; memberCount: number; red: { user_id: string; deals: { title: string } | null }[]; webQ: number; waQ: number; stock: StockRow[] };

export type Analytics = ReturnType<typeof build>;

export async function getAnalytics() {
  const sb = await createClient();
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const [orders, members, redemptions, webQ, waQ, stock] = await Promise.all([
    sb.from("orders").select("created_at, total_jmd, channel, items").gte("created_at", since).limit(10000),
    sb.from("profiles").select("id", { count: "exact", head: true }),
    sb.from("deal_redemptions").select("user_id, deals(title)"),
    sb.from("chat_messages").select("id", { count: "exact", head: true }).eq("channel", "web").eq("role", "user").gte("created_at", since),
    sb.from("chat_messages").select("id", { count: "exact", head: true }).eq("channel", "whatsapp").eq("role", "user").gte("created_at", since),
    sb.from("menu_items").select("name, stock, low_stock_at, is_available").order("stock"),
  ]);
  return build({
    rows: (orders.data ?? []) as Row[], memberCount: members.count ?? 0,
    red: (redemptions.data ?? []) as unknown as Input["red"], webQ: webQ.count ?? 0, waQ: waQ.count ?? 0, stock: (stock.data ?? []) as StockRow[],
  });
}

// ---- Demo mode: 30 days of generated sample orders (fixed seed, so the numbers are stable) ----
function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = <T,>(r: () => number, list: [T, number][]) => {
  let x = r() * list.reduce((s, [, w]) => s + w, 0);
  for (const [v, w] of list) if ((x -= w) < 0) return v;
  return list[0][0];
};

export function getDemoAnalytics() {
  const r = rng(1876);
  const menu = SAMPLE_MENU.filter((m) => m.category !== "extras");
  const weight: Record<string, number> = { "fries-medium": 9, "yaad-single": 7, "spicy-chicken": 6, "chill-chocolate": 6, "fountain-drink": 8, "bacon-boss": 5, "nuggets-10": 5, "yaad-double": 4 };
  const items = menu.map((m) => [m, weight[m.slug] ?? 1.5] as [typeof m, number]);
  const hours: [number, number][] = [[7, 2], [8, 3], [9, 2], [10, 2], [11, 5], [12, 10], [13, 9], [14, 4], [15, 3], [16, 4], [17, 7], [18, 9], [19, 7], [20, 4], [21, 3], [22, 1]];
  const rows: Row[] = [];
  const today = jm(Date.now());
  for (let d = 29; d >= 0; d--) {
    const day = new Date(today.getTime() - d * DAY);
    const weekend = day.getUTCDay() === 5 || day.getUTCDay() === 6;
    const n = Math.round((weekend ? 62 : 44) * (0.85 + r() * 0.3) * (1 + (29 - d) * 0.006)); // gentle growth
    for (let i = 0; i < n; i++) {
      const h = pick(r, hours);
      const at = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, Math.floor(r() * 60)) + JM;
      if (at > Date.now()) continue;
      const lines: OrderLine[] = [];
      for (let k = 0, c = 1 + Math.floor(r() * 3); k < c; k++) {
        const m = pick(r, items), qty = r() < 0.2 ? 2 : 1;
        lines.push({ slug: m.slug, name: m.name, qty, extras: [], unit_jmd: m.price_jmd, line_jmd: m.price_jmd * qty });
      }
      rows.push({ created_at: new Date(at).toISOString(), channel: r() < 0.3 ? "whatsapp" : "web", items: lines, total_jmd: lines.reduce((s, l) => s + l.line_jmd, 0) });
    }
  }
  const dealW: [string, number][] = SAMPLE_DEALS.map((d, i) => [d.title, [3, 1, 6, 5, 4, 3][i] ?? 2]);
  const red = Array.from({ length: 168 }, (_, i) => ({ user_id: `m${i % 131}`, deals: { title: pick(r, dealW) } }));
  return build({
    rows, memberCount: 412, red, webQ: 640, waQ: 385,
    stock: SAMPLE_MENU.map((m) => ({ name: m.name, stock: m.stock, low_stock_at: m.low_stock_at, is_available: m.is_available })),
  });
}

function build({ rows, memberCount, red, webQ, waQ, stock }: Input) {
  const now = Date.now();
  // KPIs
  const revenue = rows.reduce((s, o) => s + o.total_jmd, 0);
  const redeemers = new Set(red.map((r) => r.user_id)).size;

  // Revenue + channel split by day (last 30 days, zero-filled)
  const todayJm = jm(now);
  const days = Array.from({ length: 30 }, (_, i) => dateKey(new Date(todayJm.getTime() - (29 - i) * DAY)));
  const byDay = Object.fromEntries(days.map((d) => [d, { revenue: 0, web: 0, whatsapp: 0 }]));
  const byHour = Object.fromEntries(HOURS.map((h) => [h, 0]));
  const items = new Map<string, { qty: number; revenue: number }>();
  for (const o of rows) {
    const t = jm(o.created_at);
    const d = byDay[dateKey(t)];
    if (d) { d.revenue += o.total_jmd; d[o.channel] += 1; }
    if (t.getUTCHours() in byHour) byHour[t.getUTCHours()] += 1;
    for (const l of o.items ?? []) {
      const it = items.get(l.name) ?? { qty: 0, revenue: 0 };
      it.qty += l.qty; it.revenue += l.line_jmd;
      items.set(l.name, it);
    }
  }
  const label = (k: string) => new Date(k + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

  // Demand forecast: tomorrow, by hour = average of the same weekday over the last 4 weeks
  const tomorrow = new Date(todayJm.getTime() + DAY);
  const past = [1, 2, 3, 4].map((k) => dateKey(new Date(tomorrow.getTime() - k * 7 * DAY)));
  const sameDay = rows.filter((o) => past.includes(dateKey(jm(o.created_at))));
  const weeks = Math.max(1, new Set(sameDay.map((o) => dateKey(jm(o.created_at)))).size);
  const fHour = Object.fromEntries(HOURS.map((h) => [h, 0]));
  const fItems = new Map<string, number>();
  for (const o of sameDay) {
    const h = jm(o.created_at).getUTCHours();
    if (h in fHour) fHour[h] += 1;
    for (const l of o.items ?? []) fItems.set(l.name, (fItems.get(l.name) ?? 0) + l.qty);
  }
  const forecastByHour = HOURS.map((h) => ({ hour: hourLabel(h), orders: Math.round((fHour[h] / weeks) * 10) / 10 }));
  const peak = forecastByHour.reduce((a, b) => (b.orders > a.orders ? b : a), forecastByHour[0]);

  return {
    kpis: {
      revenue, orders: rows.length, aov: rows.length ? Math.round(revenue / rows.length) : 0,
      members: memberCount, redemptionRate: memberCount ? Math.round((redeemers / memberCount) * 100) : 0, redemptions: red.length,
    },
    revenueByDay: days.map((d) => ({ day: label(d), revenue: byDay[d].revenue })),
    channelByDay: days.map((d) => ({ day: label(d), web: byDay[d].web, whatsapp: byDay[d].whatsapp })),
    channelTotals: { web: rows.filter((o) => o.channel === "web").length, whatsapp: rows.filter((o) => o.channel === "whatsapp").length },
    ordersByHour: HOURS.map((h) => ({ hour: hourLabel(h), orders: byHour[h] })),
    topItems: [...items.entries()].sort((a, b) => b[1].qty - a[1].qty).slice(0, 8).map(([name, v]) => ({ name, ...v })),
    deals: Object.entries(red.reduce<Record<string, number>>((a, r) => { const t = r.deals?.title ?? "Deal"; a[t] = (a[t] ?? 0) + 1; return a; }, {}))
      .map(([title, redemptions]) => ({ title, redemptions })).sort((a, b) => b.redemptions - a.redemptions),
    enquiries: { web: webQ, whatsapp: waQ },
    lowStock: stock
      .filter((m) => !m.is_available || m.stock <= m.low_stock_at).map((m) => ({ name: m.name, stock: m.stock })),
    forecast: {
      weekday: WEEKDAYS[tomorrow.getUTCDay()], weeksUsed: weeks,
      byHour: forecastByHour, total: Math.round(forecastByHour.reduce((s, h) => s + h.orders, 0)), peak: peak?.hour,
      // Prep suggestion = weekday average + 10% buffer (instead of a fixed par level)
      prep: [...fItems.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, q]) => ({ name, qty: Math.ceil((q / weeks) * 1.1) })),
    },
  };
}

/** Numbers-only summary for the AI (never raw rows or personal data). */
export function summarise(a: Analytics) {
  const share = a.kpis.orders ? Math.round((a.channelTotals.whatsapp / a.kpis.orders) * 100) : 0;
  const busiest = a.ordersByHour.reduce((x, y) => (y.orders > x.orders ? y : x), a.ordersByHour[0]);
  return {
    period: "last 30 days", revenue_jmd: a.kpis.revenue, orders: a.kpis.orders, avg_order_jmd: a.kpis.aov,
    loyalty_members: a.kpis.members, members_who_redeemed_pct: a.kpis.redemptionRate,
    whatsapp_order_share_pct: share, busiest_hour: busiest?.hour,
    top_items_by_qty: a.topItems.slice(0, 5).map((i) => `${i.name} (${i.qty})`),
    bot_enquiries: a.enquiries, low_stock_items: a.lowStock.map((i) => i.name),
    forecast_tomorrow: { weekday: a.forecast.weekday, orders: a.forecast.total, peak_hour: a.forecast.peak },
  };
}
