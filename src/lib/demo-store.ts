"use client";
// Demo mode data: lives in this browser (localStorage), so every feature works with no login and no database.
// Shared across tabs: an order placed on the site shows up in the Crew app open in another tab.
import { useSyncExternalStore } from "react";
import { SAMPLE_MENU, SAMPLE_STORES } from "./sample-data";
import { jamaicaToday, TIERS, type Deal, type LedgerRow, type Order, type OrderLine, type OrderStatus, type Redemption, type Tier } from "./types";

export const DEMO_USER = "demo-customer";
const KEY = "jw-demo-store";
const WHEEL = [5, 10, 15, 20, 25, 30, 40, 50]; // same as the real daily_spin()
const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { received: "grilling", grilling: "ready", ready: "collected" };

export type DemoState = {
  ready: boolean; // false only during the server render / first paint
  points: number;
  ledger: LedgerRow[];
  orders: Order[];
  redeemed: Redemption[];
  lastSpin: string | null;
  nextNo: number;
};
type CartLike = { slug: string; name: string; qty: number; unit_jmd: number; extraNames: string[] };

const SERVER: DemoState = { ready: false, points: 0, ledger: [], orders: [], redeemed: [], lastSpin: null, nextNo: 1050 };
const listeners = new Set<() => void>();
let cache: DemoState | null = null;

const line = (slug: string, qty: number): OrderLine => {
  const m = SAMPLE_MENU.find((x) => x.slug === slug)!;
  return { slug, name: m.name, qty, extras: [], unit_jmd: m.price_jmd, line_jmd: m.price_jmd * qty };
};
const store = (id: string) => {
  const s = SAMPLE_STORES.find((x) => x.id === id) ?? SAMPLE_STORES[0];
  return { id: s.id, ref: { name: s.name, address: s.address } };
};
function makeOrder(no: number, p: { channel: Order["channel"]; name: string; user: string | null; storeId: string; items: OrderLine[]; status: OrderStatus; minsAgo: number; pickupMins?: number }): Order {
  const st = store(p.storeId);
  const created = Date.now() - p.minsAgo * 60_000;
  return {
    id: `demo-${no}`, order_no: no, user_id: p.user, channel: p.channel, customer_name: p.name, customer_phone: null,
    store_id: st.id, stores: st.ref, items: p.items, total_jmd: p.items.reduce((s, l) => s + l.line_jmd, 0), status: p.status,
    pickup_time: new Date(created + (p.pickupMins ?? 15) * 60_000).toISOString(), created_at: new Date(created).toISOString(),
  };
}

function seed(): DemoState {
  const [hwt, ng] = [SAMPLE_STORES[0].id, SAMPLE_STORES[1]?.id ?? SAMPLE_STORES[0].id];
  const ago = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
  return {
    ready: true,
    points: 1620, // Silver
    lastSpin: null,
    nextNo: 1050,
    redeemed: [],
    ledger: [
      { id: 4, delta: 25, reason: "Daily spin", created_at: ago(60 * 24) },
      { id: 3, delta: 31, reason: "Order #1031", created_at: ago(60 * 24 * 3) },
      { id: 2, delta: 44, reason: "Order #1012", created_at: ago(60 * 24 * 9) },
      { id: 1, delta: 50, reason: "Welcome bonus", created_at: ago(60 * 24 * 30) },
    ],
    orders: [
      makeOrder(1046, { channel: "web", name: "Demo Customer", user: DEMO_USER, storeId: hwt, items: [line("yaad-double", 1), line("fries-medium", 1), line("chill-chocolate", 1)], status: "received", minsAgo: 1 }),
      makeOrder(1047, { channel: "whatsapp", name: "Kemar B.", user: null, storeId: hwt, items: [line("spicy-chicken", 2), line("fountain-drink", 2)], status: "grilling", minsAgo: 6 }),
      makeOrder(1048, { channel: "web", name: "Shanice W.", user: null, storeId: ng, items: [line("nuggets-10", 1), line("fries-medium", 1)], status: "received", minsAgo: 3 }),
      makeOrder(1049, { channel: "web", name: "Andre M.", user: null, storeId: hwt, items: [line("bacon-boss", 1), line("fountain-drink", 1)], status: "ready", minsAgo: 12 }),
    ],
  };
}

function load(): DemoState {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as DemoState | null;
    cache = saved?.orders ? { ...saved, ready: true } : seed();
  } catch {
    cache = seed();
  }
  if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(cache));
  return cache;
}
function save(next: DemoState) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

let wired = false;
function subscribe(fn: () => void) {
  if (!wired) {
    wired = true;
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      cache = null;
      listeners.forEach((l) => l());
    });
  }
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** Live demo data for client components. */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, load, () => SERVER);
}

export const tierOf = (points: number): Tier => [...TIERS].reverse().find((t) => points >= t.min)!.id;
const tierRank = (t: Tier) => TIERS.findIndex((x) => x.id === t);

/** Deals the demo member can redeem now (tier-matched, not yet redeemed). */
export const availableDeals = (s: DemoState, deals: Deal[]) =>
  deals.filter((d) => d.is_active && tierRank(d.min_tier) <= tierRank(tierOf(s.points)) && !s.redeemed.some((r) => r.id === d.id));

const addPoints = (s: DemoState, delta: number, reason: string): DemoState => ({
  ...s,
  points: s.points + delta,
  ledger: [{ id: Date.now(), delta, reason, created_at: new Date().toISOString() }, ...s.ledger].slice(0, 20),
});

// ---- actions ----
export function placeDemoOrder(lines: CartLike[], storeId: string, pickupMins: number): string {
  const s = load();
  const no = s.nextNo;
  const items = lines.map((l) => ({ slug: l.slug, name: l.name, qty: l.qty, extras: l.extraNames, unit_jmd: l.unit_jmd, line_jmd: l.unit_jmd * l.qty }));
  const order = makeOrder(no, { channel: "web", name: "Demo Customer", user: DEMO_USER, storeId, items, status: "received", minsAgo: 0, pickupMins });
  const earned = Math.floor(order.total_jmd / 100); // 1 point per J$100, like the real place_order()
  save(addPoints({ ...s, nextNo: no + 1, orders: [...s.orders, order] }, earned, `Order #${no}`));
  return order.id;
}

/** The WhatsApp order from the tour's phone script. Created once per demo session. */
export function simulateWhatsAppOrder(name = "Kemar (WhatsApp)") {
  const s = load();
  if (s.orders.some((o) => o.customer_name === name && o.status !== "collected")) return;
  const no = s.nextNo;
  const order = makeOrder(no, { channel: "whatsapp", name, user: null, storeId: SAMPLE_STORES[0].id, items: [line("yaad-double", 2), line("chill-chocolate", 1)], status: "received", minsAgo: 0 });
  save({ ...s, nextNo: no + 1, orders: [...s.orders, order] });
}

/** Moves an order one step along. Returns the updated order (or null if already collected). */
export function advanceDemoOrder(id: string, onlyFrom?: OrderStatus): Order | null {
  const s = load();
  const o = s.orders.find((x) => x.id === id);
  const to = o && NEXT[o.status];
  if (!o || !to || (onlyFrom && o.status !== onlyFrom)) return null;
  const next = { ...o, status: to };
  save({ ...s, orders: s.orders.map((x) => (x.id === id ? next : x)) });
  return next;
}

export function spinDemo(): { data?: number; error?: string } {
  const s = load();
  if (s.lastSpin === jamaicaToday()) return { error: "You've had today's spin. Come back tomorrow!" };
  const won = WHEEL[Math.floor(Math.random() * WHEEL.length)];
  save(addPoints({ ...s, lastSpin: jamaicaToday() }, won, "Daily spin"));
  return { data: won };
}

export function redeemDemo(d: Deal): { data?: string; error?: string } {
  const s = load();
  if (s.redeemed.some((r) => r.id === d.id)) return { error: "Already redeemed" };
  const code = "WB-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  save({ ...s, redeemed: [{ id: d.id, code, title: d.title, redeemed_at: new Date().toISOString() }, ...s.redeemed] });
  return { data: code };
}

export function resetDemoStore() {
  localStorage.removeItem(KEY);
  cache = null;
  listeners.forEach((l) => l());
}
