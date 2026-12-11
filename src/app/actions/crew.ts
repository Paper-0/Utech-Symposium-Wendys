"use server";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyIfReady } from "@/lib/whatsapp";
import type { Order, OrderStatus } from "@/lib/types";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { received: "grilling", grilling: "ready", ready: "collected" };
type R = { error?: string };

// RLS + column grants do the security: only staff can update orders(status) and menu_items(stock, is_available).
export async function advanceOrder(id: string, from: OrderStatus): Promise<R & { status?: OrderStatus }> {
  const to = NEXT[from];
  if (!to) return { error: "Already collected" };
  const sb = await createClient();
  const { data, error } = await sb
    .from("orders").update({ status: to })
    .eq("id", id).eq("status", from) // ignore double taps / another tablet already moved it
    .select("*, stores(name)").maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "Order already moved on" };
  const o = data as Order;
  after(() => notifyIfReady({ ...o, store: o.stores?.name })); // automation: WhatsApp "ready for pickup"
  return { status: to };
}

export async function setStock(id: string, stock: number): Promise<R> {
  const n = Math.max(0, Math.min(9999, Math.round(stock)));
  const sb = await createClient();
  const { error, count } = await sb.from("menu_items")
    .update(n === 0 ? { stock: 0, is_available: false } : { stock: n }, { count: "exact" }).eq("id", id);
  return error ? { error: error.message } : count === 0 ? { error: "Not allowed" } : {};
}

export async function setAvailable(id: string, available: boolean): Promise<R> {
  const sb = await createClient();
  if (available) {
    const { data } = await sb.from("menu_items").select("stock").eq("id", id).single();
    if (!data?.stock) return { error: "Add stock first" };
  }
  const { error, count } = await sb.from("menu_items").update({ is_available: available }, { count: "exact" }).eq("id", id);
  return error ? { error: error.message } : count === 0 ? { error: "Not allowed" } : {};
}
