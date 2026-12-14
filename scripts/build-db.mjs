// Builds the whole database (tables, security, functions, menu/stores/deals) in one command:
//   npm run build-db
// Needs SUPABASE_ACCESS_TOKEN in .env.local: a personal access token from
// supabase.com/dashboard/account/tokens (used only from your machine, never by the app).
// Same result as pasting supabase/setup-all.sql into the Supabase SQL Editor.
import fs from "node:fs";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, token = process.env.SUPABASE_ACCESS_TOKEN;
if (!url || !token) { console.error("✗ Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_ACCESS_TOKEN in .env.local first."); process.exit(1); }
const ref = new URL(url).hostname.split(".")[0];
const sql = fs.readFileSync(new URL("../supabase/setup-all.sql", import.meta.url), "utf8");

console.log(`… Running setup-all.sql on project ${ref}`);
const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query: sql }),
});
const text = await res.text();
if (!res.ok) { console.error(`✗ Failed (${res.status}):`, text.slice(0, 800)); process.exit(1); }

const check = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query: "select (select count(*) from public.menu_items) menu, (select count(*) from public.stores) stores, (select count(*) from public.deals) deals" }),
});
console.log("✓ Database built:", await check.text());
console.log("Next: npm run setup-demo");
