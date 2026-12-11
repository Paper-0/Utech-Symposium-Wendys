import "server-only";
import { createClient } from "./supabase/server";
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

export type Analytics = Awaited<ReturnType<typeof getAnalytics>>;

export async function getAnalytics() {
  const sb = await createClient();
  const now = Date.now();
  const since = new Date(now - 30 * DAY).toISOString();
  const [orders, members, redemptions, webQ, waQ, stock] = await Promise.all([
    sb.from("orders").select("created_at, total_jmd, channel, items").gte("created_at", since).limit(10000),
    sb.from("profiles").select("id", { count: "exact", head: true }),
    sb.from("deal_redemptions").select("user_id, deals(title)"),
    sb.from("chat_messages").select("id", { count: "exact", head: true }).eq("channel", "web").eq("role", "user").gte("created_at", since),
    sb.from("chat_messages").select("id", { count: "exact", head: true }).eq("channel", "whatsapp").eq("role", "user").gte("created_at", since),
    sb.from("menu_items").select("name, stock, low_stock_at, is_available").order("stock"),
  ]);
  const rows = (orders.data ?? []) as Row[];

  // KPIs
  const revenue = rows.reduce((s, o) => s + o.total_jmd, 0);
  const memberCount = members.count ?? 0;
  const red = (redemptions.data ?? []) as unknown as { user_id: string; deals: { title: string } | null }[];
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
    enquiries: { web: webQ.count ?? 0, whatsapp: waQ.count ?? 0 },
    lowStock: ((stock.data ?? []) as { name: string; stock: number; low_stock_at: number; is_available: boolean }[])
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
