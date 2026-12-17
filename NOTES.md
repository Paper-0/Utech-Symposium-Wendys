# NOTES (keep ≤ 30 lines)
Brief: ../wendys-jamaica-claude-code-prompt.md (+ "Update 1"). App in `wendys-jamaica/`. ALL 9 PHASES BUILT.
Brand: fictional "Wellburger" (UTech rule: no Wendy's trademarks). Own logo = components/logo.tsx + app/icon.svg.

## Setup order
1. Supabase SQL editor: schema.sql → seed.sql (re-runnable). Auth > Email: turn OFF "Confirm email".
2. Sign up demo account in app → set email in supabase/demo.sql (CHANGE ME) → run demo.sql. Set DEMO_EMAIL/DEMO_PASSWORD.
3. Manager: `update public.profiles set role='manager' where id=(select id from auth.users where email='x');`
4. Deploy + WhatsApp: docs/WHATSAPP_SETUP.md. AI_MODEL=gemini-3.5-flash-lite (2.5-flash retired).

## Map
- (site)/ = customer pages (Header/Footer/ChatWidget layout). crew/ + manager/ = staff layouts via components/staff/staff-gate.tsx.
- Orders: create_order_internal() = shared pricing+stock (web place_order + WhatsApp via admin client). Items JSON [{slug,qty,extras}].
- AI: lib/ai.ts askAI() only LLM call · lib/assistant.ts shared context · lib/whatsapp-bot.ts · actions/manager.ts insights (lib/analytics.ts summarise = numbers only).
- WhatsApp: api/whatsapp (after(), dedupe wa_message_id), lib/whatsapp.ts notifyIfReady (called from actions/crew.ts advanceOrder).
- Crew PWA: public/crew.webmanifest, public/crew-sw.js, api/crew-icon. Kitchen = Realtime INSERT/UPDATE/DELETE.
- Demo mode (no login, no DB): bottom switch sets cookie jw-demo=1 (demo-toggle.tsx) → server pages check lib/demo.ts isDemoMode();
  orders/points/spin/deals live in localStorage via lib/demo-store.ts (shared across tabs). Dashboard = getDemoAnalytics() (seeded sample).
- Tour: DemoChrome (root layout) → DemoBar; steps in tour-steps.ts. Events: 'wj-chat', 'wj-cart-demo', 'wj-tour-start'.

## Key decisions / defaults
- Next 16 cacheComponents ON → cookie/Supabase reads inside <Suspense>. proxy.ts = session refresh (skips api/whatsapp).
- Brand tokens: app/globals.css. UI kit: components/ui/basic.tsx, overlay.tsx, form.tsx. Images public/menu/<slug>.jpg (fallback card).
- Column grants lock points/tier/role/totals; staff update menu_items(stock,is_available), orders(status) only. chat_messages server-only.
- Guest tracker: getOrder() falls back to admin client (order UUID = access key) + 10s poll.
- Spin values [5..50 ×8] in daily_spin() and spin-wheel.tsx. Tiers Silver 1500 / Gold 4000.
- AI quotes: WhatsApp totals computed server-side (LLM math unreliable). Chart palette validated (brand red; web blue #257de0, WhatsApp orange #f47230). Sample phones 1876555… never messaged.

## Status
- Supabase tables not yet created by user; demo mode works without them. GitHub: Paper-0/Utech-Symposium-Wendys. Vercel: utech-symposium-foods (Git link needs Vercel GitHub app access).
