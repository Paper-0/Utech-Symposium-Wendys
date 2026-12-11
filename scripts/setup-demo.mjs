// One-command demo setup (run AFTER pasting supabase/setup-all.sql into the Supabase SQL editor):
//   node --env-file=.env.local scripts/setup-demo.mjs
// Creates/updates a confirmed demo account, saves DEMO_EMAIL/DEMO_PASSWORD to .env.local,
// fills it with sample data via seed_demo(), and checks everything loaded.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import fs from "node:fs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) { console.error("✗ Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first."); process.exit(1); }
const sb = createClient(url, secret, { auth: { persistSession: false } });

const { error: tableErr } = await sb.from("menu_items").select("id").limit(1);
if (tableErr) { console.error("✗ Tables missing. Paste supabase/setup-all.sql into Supabase > SQL Editor and run it.\n ", tableErr.message); process.exit(1); }

const email = process.env.DEMO_EMAIL || "demo@example.com";
const password = process.env.DEMO_PASSWORD || "Demo-" + randomBytes(12).toString("base64url");

const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
const existing = list?.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
if (existing) {
  const { error } = await sb.auth.admin.updateUserById(existing.id, { password, email_confirm: true });
  if (error) { console.error("✗ Could not update demo user:", error.message); process.exit(1); }
  console.log("✓ Demo user exists, password synced");
} else {
  const { error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: "Demo Customer", parish: "St. Andrew" } });
  if (error) { console.error("✗ Could not create demo user:", error.message); process.exit(1); }
  console.log("✓ Demo user created:", email);
}

let env = fs.readFileSync(".env.local", "utf8");
for (const [k, v] of [["DEMO_EMAIL", email], ["DEMO_PASSWORD", password]]) {
  env = new RegExp(`^${k}=.*$`, "m").test(env) ? env.replace(new RegExp(`^${k}=.*$`, "m"), `${k}=${v}`) : env + `\n${k}=${v}`;
}
fs.writeFileSync(".env.local", env);
console.log("✓ DEMO_EMAIL / DEMO_PASSWORD saved to .env.local");

const { data: msg, error: seedErr } = await sb.rpc("seed_demo", { p_email: email });
if (seedErr) { console.error("✗ seed_demo failed:", seedErr.message); process.exit(1); }
console.log("✓", msg);

const count = async (t, f = (q) => q) => (await f(sb.from(t).select("*", { count: "exact", head: true }))).count;
console.log(`✓ Loaded: ${await count("menu_items")} menu items, ${await count("stores")} stores, ${await count("deals")} deals, ` +
  `${await count("orders")} orders (${await count("orders", (q) => q.eq("channel", "whatsapp"))} WhatsApp), ${await count("chat_messages")} chat messages`);
console.log("\nNext: npm run dev → http://localhost:3000 → Try the demo → press P to present.");
