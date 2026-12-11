# NOTES (keep ≤ 30 lines)
Brief: ../wendys-jamaica-claude-code-prompt.md (+ "Update 1" at its end; already reflected in schema). App lives in `wendys-jamaica/` (parent folder name has spaces → invalid npm name).

## Done
- Phase 1: shell (header/cart icon, footer, page transitions via app/template.tsx), animated hero, deals strip, /menu (tabs, search, allergen "avoid" chips, calorie slider, sold-out + low-stock badges, item Sheet), schema.sql, seed.sql.
- Phase 2: /signup, /login, logout (form on /account), /account (points, tier, edit name/phone/parish), /account/preferences. /menu pre-sets saved allergens.
- Phase 3: /rewards (count-up points + tier bar, member QR, spin wheel, points history, Your deals + Redeemed w/ code+QR modal). Home 'Picked for you' strip when logged in. Rewards in nav + account.

- Phase 4: cart (components/cart/cart-provider.tsx: context+localStorage, fly-to-cart, CartBadge), /build builder, /cart, /checkout (mock Lynk/Card → actions/orders.ts placeOrder), /orders/[id] tracker (Realtime + 10s poll fallback; getOrder() falls back to admin client for guests), /stores by parish. login supports ?next=.
- Phase 5: lib/ai.ts askAI() (Gemini REST, thinkingLevel minimal, JSON schema, 8s timeout). lib/assistant.ts getShopContext()+systemPrompt() (shared w/ WhatsApp) + shopAssistant() (validates slugs, allergens, qty). actions/chat.ts logs via after(). components/chat-widget.tsx (open via window event 'wj-chat'; hidden on /crew,/manager).
- Phase 6: /api/whatsapp (after() + dedupe via chat_messages.wa_message_id unique), lib/whatsapp-bot.ts (keywords, AI order JSON → create_order_internal, server-side quote total), lib/whatsapp.ts (sendWhatsApp, notifyIfReady, siteUrl). docs/WHATSAPP_SETUP.md.

## Key decisions / defaults
- Next 16.5.1: `cacheComponents` is ON → any Supabase/cookies read must sit inside <Suspense> (see app/page.tsx, app/menu/page.tsx).
- Pages render empty states if Supabase env is missing (hasSupabase() in lib/supabase/server.ts).
- Brand tokens: src/app/globals.css (:root + @theme). Fonts: layout.tsx (Poppins display, Geist body). Utilities: bg-brand, text-ink, bg-cream, bg-accent, rounded-card, rounded-pill, font-display.
- UI kit: components/ui/basic.tsx (Button, ButtonLink, Card, Badge), ui/overlay.tsx (Modal, Sheet). MotionConfig reducedMotion="user" in components/providers.tsx.
- Menu images: public/menu/<slug>.jpg, fallback in components/menu-image.tsx. Logo slot: public/brand/.
- Orders: `create_order_internal(user_id, channel, name, phone, store, items, pickup)` = shared pricing+stock logic, service_role only. `place_order` (web) wraps it with auth.uid(). WhatsApp (Phase 6) calls it via admin client. Returns orders row; `order_no` is the short customer-facing number.
- Spin wheel values [5..50 x8] live in both daily_spin() and spin-wheel.tsx WHEEL. Rewards actions: app/actions/rewards.ts; client router.refresh() after.
- Order items JSON: [{slug, qty, extras:[extra slugs]}]. Extras = menu_items category 'extras'. Builder base item slug: build-your-own.
- Column grants lock points/tier/role/totals; staff may update menu_items(stock,is_available) and orders(status) only.
- Auth: server actions in app/actions/auth.ts (useActionState + FormState). lib/auth.ts getSession()/getPreferences() (React cache). Header shows Log in / account icon. Form kit: components/ui/form.tsx (Field, Input, Chip, Submit, Status).
- Supabase 'Confirm email' ON → signup shows "check your email"; for the demo turn it OFF (Auth > Providers > Email). Birthday locked after signup (not in edit form).

## data-tour ids so far
hero, deals, personal-deals, menu-filters, cart (header icon, id="cart-icon" = fly-to-cart target), rewards, member-qr, spin, my-deals, points-history, burger-builder, cart-page, checkout, payment, tracker, stores, chatbot (button), chatbot-panel

## Next
- PROMPT_LOG.md: each phase = prompts verbatim, built, weak spots, fix prompts, tested+result. Final "Final prompts and reflection" section after Phase 9.
Phase 6: Vercel + Meta WhatsApp steps, /api/whatsapp (GET verify, POST reply <10s, dedupe msg ids, keywords menu/deals/status, AI JSON order → create_order_internal via admin client w/ channel whatsapp, tracker link), 'ready' → WhatsApp notify, log chat_messages. AI_MODEL=gemini-3.5-flash-lite (2.5-flash retired). Supabase tables NOT created yet: user must run schema.sql + seed.sql.
