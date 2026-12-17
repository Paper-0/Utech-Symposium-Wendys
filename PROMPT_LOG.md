# Prompt log

## AI tools used
- **Claude (chat):** planning the solution and writing the build brief.
- **Claude Code:** building the app phase by phase from the brief.
- **Gemini API (free tier):** powers the website chatbot, the WhatsApp bot and the manager "AI insights" (one helper: `src/lib/ai.ts` → `askAI()`).

## Phase 1: Shell and menu
**Prompts (verbatim)**
1. "from the .md file the project" (with `wendys-jamaica-claude-code-prompt.md` open; the brief ends "Start with Phase 1.")
2. "review the new .md file before prosceding i replaced it"

**Built:** Next.js 16 + Tailwind scaffold, brand tokens in one file, header with cart icon, footer disclaimer, page transitions, animated hero, featured deals strip, menu page (category tabs, search, allergen and calorie filters, sold-out/low-stock badges, item detail sheet), Supabase clients + proxy.ts session refresh, full `schema.sql` (RLS, column locks, deals/spin/order functions, realtime) and `seed.sql` (22 items, 5 stores, 6 deals).

**Problems / limitations found**
- Project folder name has spaces, which npm rejects → app scaffolded into `wendys-jamaica/`.
- Brief's `place_order` uses `auth.uid()`, but WhatsApp guests have no login → pricing/stock moved into a shared server-only `create_order_internal()`; both channels use it.
- Next 16 ships with Cache Components on → cookie-based Supabase reads failed outside Suspense; wrapped data sections in `<Suspense>`.
- Stray `package-lock.json` in the home folder confused Turbopack → set `turbopack.root`.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` with no env (empty states) and with dummy Supabase env (partial prerender) → both pass.

## Phase 2: Accounts
**Prompts (verbatim)**
1. "next"

**Built:** sign-up (name, email, password, birthday, parish) with profile created by the database trigger from sign-up metadata; log in / log out with Server Actions; protected `/account` (points, tier, editable name/phone/parish); `/account/preferences` (favourite categories, allergens, preferred store, deal alerts); header switches between "Log in" and an account icon; `/menu` pre-applies the saved allergen filter.

**Problems / limitations found**
- Supabase requires email confirmation by default, but the brief says no emails → sign-up shows a "check your email" message when no session comes back; for the demo, turn off "Confirm email" in Supabase.
- Birthday could be edited to farm the birthday deal → it is set at sign-up only and not in the edit form.

**Follow-up prompts that fixed them:** none needed.

**Tested:** `npm run build` with dummy Supabase env → passes (all routes partial prerender).

## Refinement: Update 1 (after Phase 2)
**Prompt (verbatim):** "UPDATE TO THE BRIEF. Finish the step you're on, then apply this. ..." (full text appended to the brief as "## Update 1"). It reframed the project around the symposium's six required technologies (web chatbot, website, Crew app, WhatsApp + AI, manager analytics, extra AI), added roles, stock, WhatsApp orders and chat logs to the schema, and replaced old phases 5–6 with new phases 5–9.

**Result:** The schema, seed, footer, env example, admin client and sold-out badges already matched, because the brief was replaced before Phase 1. Only the docs changed: the brief, this log and NOTES.md.

**Weak spot:** The update asked for `PROMPT.md` and `update-01.sql`. There is no `PROMPT.md`, so the update went into the brief file. No old `is_admin` schema ever existed, so no ALTER file was needed.

## Phase 3: Loyalty and deals
**Prompts (verbatim)**
1. "build the next phase"

**Built:** `/rewards` with a count-up points total, an animated tier progress bar (Silver 1,500 / Gold 4,000), a member QR card, the daily spin wheel, points history, and "Your deals" from `get_my_deals()`. Redeeming a deal shows a code and a QR, and redeemed codes can be reopened. When logged in, the home page shows a "Picked for you" deals strip. Rewards was added to the header and the account page.

**Problems / weak spots in the first output**
- `daily_spin()` awarded any number from 5 to 50, so the wheel couldn't land on the amount won → the function now picks one of the wheel's 8 values (5–50), and the same list sits in `spin-wheel.tsx`.
- If the page refreshed mid-spin, the new points showed before the wheel stopped → the refresh now waits until the animation ends.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint on the new files both pass. To check in the browser: log in → Rewards → spin (a second spin is blocked) → redeem a deal (code + QR) → it moves to "Redeemed" → the home page shows "Picked for you". _(Screenshots: add here.)_

## Phase 4: Ordering
**Prompts (verbatim)**
1. "next"

**Built:** a cart (React context + localStorage) with a fly-to-cart animation and a count badge on the header icon; add to cart from the menu sheet; build-your-burger (1–3 patties plus toppings, layers drop in as you stack them, live price and calories); `/cart`; `/checkout` (pickup store and time, mock Lynk or Card payment that always succeeds, then `place_order`); a live tracker at `/orders/[id]` (animated status steps updated by Supabase Realtime); and `/stores` grouped by parish with "Open in Google Maps" links.

**Problems / weak spots in the first output**
- Realtime follows the orders table's security rules, so a guest WhatsApp customer's tracker link would never update → the tracker also checks the status every 10 seconds on the server, and guest orders are read by their unguessable order id.
- Checkout needs a login, and logging in always went to /account → login now accepts `?next=/checkout` (only same-site paths).
- `Object.groupBy` is missing on Node 20 (a possible Vercel runtime) → replaced with a plain reduce.
- The first smoke test ran on a build made with dummy keys, so no data loaded → rebuilt with the real `.env.local`.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint pass. The production server returned 200 for /, /menu, /build, /stores, /cart, /checkout and /orders/[id]. Testing with real data was blocked because the Supabase tables don't exist yet (schema.sql and seed.sql not run). _(Screenshots: add here.)_

## Phase 5: AI chatbot (website)
**Prompts (verbatim)**
1. "yes and build the next phase next"

**Built:** `src/lib/ai.ts` → `askAI()`, the single Gemini helper: model read from `AI_MODEL`, short system prompt, last ~10 messages, max 400 output tokens, minimal thinking, JSON output schema, 8 s timeout. `src/lib/assistant.ts` builds the system prompt from live data (in-stock menu with price, calories and allergens; active deals; store hours) and is shared with the WhatsApp bot. A floating chat button opens an animated panel with a typing indicator, suggestion chips, and "Add to cart" buttons with quantities. A logged-in user's allergens are passed to the bot and also enforced in code. Both sides of every chat are logged to `chat_messages` (channel 'web') after the reply is sent.

**Problems / weak spots in the first output**
- `gemini-2.5-flash` returned 404 ("no longer available to new users") → switched `AI_MODEL` to `gemini-3.5-flash-lite`. Gemini 3 rejects `thinkingBudget: 0`, so `askAI()` now picks the right thinking setting for each model family.
- In the live test, "feed 3" came back as repeated slugs, and my first version deduped them into "add 1" → repeats now become quantities ("Add 3").
- `usePathname()` in the layout broke prerendering of /orders/[id] (Cache Components) → wrapped the widget in `<Suspense>`.
- Model output isn't trusted: slugs are checked against live stock and the user's allergens before buttons render.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint pass. Live Gemini tests with the seed menu (Supabase tables not created yet):
- "Feed 3 under J$4,000" → 3 Jr. Bacon Cheeseburgers + 3 fries = J$3,600 (maths correct).
- Dairy-avoiding customer → no Frosty or baked potato, and it said there's no dairy-free dessert.
- "Who won the World Cup? Do you deliver?" → politely declined, and correctly said pickup only.
- Latency 1.5–4.7 s, about 800 tokens per call. _(Screenshots: add here.)_

## Phase 6: WhatsApp + AI
**Prompts (verbatim)**
1. "how many phases are lext"
2. "build the remainding phases"

**Built:** `docs/WHATSAPP_SETUP.md` (Vercel deploy + Meta test number + webhook). `/api/whatsapp`: GET verifies the token. POST replies 200 straight away and handles the message in the background with `after()`; duplicate message ids are dropped by a unique index on `chat_messages.wa_message_id`. The keywords "menu", "deals" and "status" are answered without AI. Everything else goes to the same `askAI()` + shop context as the website bot, with order-taking rules and a JSON schema (`reply`, `action`, `order`). On "place_order", the order goes through the same `create_order_internal()` as web checkout with channel 'whatsapp', and the reply gives the order number, total, pickup time and tracker link. `notifyIfReady()` sends "Your order is ready for pickup" (wired to the Crew app in Phase 7). Both sides are logged with channel 'whatsapp'. An optional `WHATSAPP_APP_SECRET` adds signature checking.

**Problems / weak spots in the first output**
- In the live multi-turn test, the model's order summary said J$3,550 when the real total was J$4,050 (it did the sum wrong) → quoted totals are now calculated by the server from menu prices and replace the model's total line. The placed order was always priced by the database.
- Item slugs ("frosty-chocolate") leaked into replies → added "never show slugs" to the rules.
- Meta retries slow webhooks, which could double-reply → the route acknowledges immediately, and repeated message ids are ignored by the database.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint pass. Local webhook: correct token → echoes the challenge; wrong token → 403; status callback → 200. Live Gemini 3-turn order (order → store → "YES") returned `action: place_order` with the right slugs, quantities and extras (~1 s per turn). A real WhatsApp round trip needs the Vercel deploy + Meta setup. _(Screenshots: add here.)_

## Phase 7: Crew app (operational application)
**Prompts (verbatim)**
1. "build the remainding phases" (same prompt as Phase 6)

**Built:** `/crew` as a separate installable PWA: its own manifest (`/crew.webmanifest`, scope /crew, landscape), generated PNG icons (`/api/crew-icon`), a network-only service worker, and a dark tablet-first layout with large touch targets. Crew and manager roles only (`StaffGate`); other users see "Staff only".
- **Kitchen display:** New / On the grill / Ready columns, live via Supabase Realtime. Each order shows a Web or WhatsApp badge and its age. Tap to advance; double taps are blocked by a status check. New orders trigger a full-screen flash, a highlight ring and a two-tone chime (Web Audio, enabled by a "Sound" button). The store filter is remembered per tablet. Marking an order **Ready** sends the WhatsApp "ready for pickup" message automatically.
- **Stock:** ±1 / +10 counters, an Available / Sold out switch (it refuses to mark an item available with 0 stock), and a low-stock alert list. Changes take effect on the menu and both bots straight away, since they read live data.

Customer pages moved into a `(site)` route group so the Crew and Manager apps get their own layout; staff also get a "Staff" link in the site header.

**Problems / weak spots in the first output**
- The customer header, footer and chat would have appeared on the kitchen tablet → moved into the `(site)` route group.
- Browsers block sound until the user interacts → added a Sound on/off button that unlocks audio.
- Lint flagged `Date.now()` in a server component and a plain `<a>` link → moved the query to `getKitchenOrders()` and used `Link`.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint pass. Live kitchen and stock testing needs the database (schema.sql + seed.sql) and a crew or manager account. _(Screenshots: add here.)_

## Phase 8: Manager dashboard (data analytics + AI)
**Prompts (verbatim)**
1. "build the remainding phases" (same prompt as Phase 6)

**Built:** `/manager` (managers only), with every number aggregated on the server in Jamaica time (`src/lib/analytics.ts`).
- **KPI cards:** revenue, orders (with WhatsApp share), average order value, loyalty members (with deal redemption rate).
- **Recharts charts:** revenue by day, orders per day split web vs WhatsApp, orders by hour, top items, redemptions per deal. Every chart has a "Show data" table.
- **Automation impact:** enquiries handled by each bot, with "Estimated" staff time saved; the minutes-per-enquiry assumption is editable on screen.
- **Demand forecast:** tomorrow's orders by hour, averaged over the same weekday in the last 4 weeks, plus a prep plan (forecast + 10%) framed as cutting food waste.
- **"AI insights":** sends only an aggregated numbers summary to `askAI()` (JSON schema) and returns 3 recommendations.
- A low-stock banner links to the Crew stock screen.

Chart colours were checked with the dataviz palette validator (brand red for single series; blue/orange for web vs WhatsApp, which passed the colour-blindness checks; orange's low contrast is covered by the legend, numbers and data tables).

**Problems / weak spots in the first output**
- In the live insights test, the AI claimed an unsupported cause ("only 210 Baconators sold *because* stock is low") → the prompt now forbids claiming causes the data cannot show.
- Raw order rows must never reach the AI → `summarise()` builds a numbers-only object (no names, phones or row data).

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint pass. Live Gemini insights test on sample aggregates: 3 specific recommendations citing real figures in 2.3 s. Charts need demo data (Phase 9 `demo.sql`) to fill. _(Screenshots: add here.)_

**Make an account a manager (Supabase SQL editor):**
`update public.profiles set role = 'manager' where id = (select id from auth.users where email = 'you@example.com');`

## Phase 9: Demo mode and presentation
**Prompts (verbatim)**
1. "build the remainding phases" (same prompt as Phase 6)

**Built:**
- **`supabase/demo.sql`:** set the demo account's email and run it. It makes the account Silver with 3,650 points (350 from Gold), a birthday this month, saved preferences, 2 redemptions, points history and the manager role, and sets `is_demo`. It also adds about 30 days of sample orders across both channels (WhatsApp share growing over the month, busier Fridays and Saturdays, lunch and dinner peaks), some still in the kitchen today, about 300 bot enquiries, and low-stock Baconator and Chili. It then saves a baseline snapshot.
- **`reset_demo()`:** works only for the is_demo account. It restores the profile, points, spin date, preferences, redemptions and stock, and deletes orders placed during the demo.
- **`demo_advance_order()`:** works only on the demo account's own orders. The tracker calls it every 8 s, and Realtime updates the tracker and the Crew board.
- **"Try the demo":** a button on the home hero and the login page; a server action signs in with `DEMO_EMAIL` / `DEMO_PASSWORD`, with clear error messages if they're missing.
- **Demo banner on every page** (site, Crew, Manager): Start tour, Present (P), Fullscreen, Reset demo.
- **Guided tour (no library):** 16 steps of `{ route, tourId, title, text }` in the brief's order. It moves between pages, spotlights each `data-tour` element with an animated spring spotlight, opens the chatbot itself, puts a sample item in an empty cart so checkout shows, and plays a WhatsApp phone mock-up with an animated conversation.
- **Presentation mode:** P starts it, ←/→ step, F fullscreen, A auto-play (10 s), Esc exits; captions get much larger. Tour state survives page reloads.

**Problems / weak spots in the first output**
- The tracker step needs an order id that differs every run → added `/orders/latest`, which redirects to the newest order, and steps can match a path prefix.
- The checkout step showed "cart empty" in a fresh session → the tour fills an empty cart with a sample item through a browser event.
- The caption width was built from a template string, which Tailwind can't detect, so it got no width → replaced with two fixed classes.
- Orders deleted by Reset stayed on the kitchen board → the board now handles Realtime DELETE events.

**Follow-up prompts that fixed them:** none needed (fixed during the phase).

**Tested:** `npm run build` and eslint pass. The production server returned 200 for all 14 pages plus the manifest and service worker; the icon is a real PNG; "Try the demo" renders, and the missing-env message shows; /crew sends logged-out users to login. The SQL (`schema.sql` demo functions, `demo.sql`) was reviewed by hand but not executed: Supabase tables weren't created yet, and DDL can't run through the API keys. _(Screenshots: add here.)_

## Final prompts and reflection
**Prompts behind the final features:** the build brief (written with Claude chat) and "Update 1" (the symposium's six required technologies, roles/stock/WhatsApp schema, phases 5–9), then short steering prompts: "next", "build the next phase", "yes and build the next phase next", "build the remainding phases". A GitHub "Repository not found" error was pasted in and diagnosed (the remote repo was missing or private for the signed-in account).

**Where the AI tools worked well**
- Claude Code turned a detailed brief into a working full-stack app phase by phase. It kept the security rules consistent: database security rules on every table, column-level locks, and server-only pricing shared by web and WhatsApp orders.
- Gemini (`gemini-3.5-flash-lite`) did well when given live data and a JSON schema: correct budget meals, allergen-aware answers, polite refusals, and structured WhatsApp orders in about 1–5 s.
- Live tests against the real model caught problems that reading code would miss.

**Where they fell short or needed correcting**
- Gemini got arithmetic wrong (it quoted J$3,550 for a J$4,050 order) and once claimed a cause the data couldn't show → totals are now calculated on the server, and the insights prompt forbids unsupported causes.
- The model named in the brief (`gemini-2.5-flash`) had been retired for new users, and Gemini 3 rejected the old "thinking" setting → model switched and `askAI()` made version-aware.
- Claude Code's first drafts had framework-specific slips (Next 16 Cache Components needing `<Suspense>`, `Object.groupBy` on Node 20, a template-string Tailwind class, lint rules). The build and lint checks after each phase caught them.

**Limitations**
- It's a prototype: payments are simulated, demo figures are sample data and labelled "Estimated", and there are no automated tests.
- WhatsApp uses Meta's test number (verified recipients only, 24 h reply window), and the free AI tier has rate limits.
- AI answers can still be wrong. Items, prices and stock are checked by the server, but staff should confirm allergens.
- The demand forecast is a simple 4-week average for the same weekday, not a trained model.

## Refinement: chatbot works without the database
**Prompts (verbatim):** "build everything basic, i need a demo asap leave hard features for later" · "is the chatbot built?" · "if not build it"

**Built:** The chatbot was already built. To make it demo-ready before the database is set up, the bots now fall back to the sample menu, deals and stores (`src/lib/sample-data.ts`, generated from `seed.sql`). Also added a one-paste `supabase/setup-all.sql`, a `seed_demo()` function, and `npm run setup-demo` (creates a confirmed demo account and loads the sample data).

**Weak spot found:** In an end-to-end test through the app's own code, a dairy-avoiding customer was told to "try our Frosty" (buttons were blocked, but the text still suggested it) → unsafe items are now removed from the menu the AI sees, instead of relying on a prompt rule.

**Tested:** a temporary route called the real `shopAssistant()` on the dev server (route deleted afterwards):
- "Feed 3 under J$4,000" → 3 Dave's Singles = J$3,450 (correct).
- Dairy-avoider asking for something sweet → says there's no dairy-free dessert and offers safe options.
- Deals and Montego Bay hours → correct from the data.
- Off-topic → declined.
- Typical reply time 1–3 s.

## Refinement: public pages work without the database
**Prompt (verbatim):** "continue"

**Built:** The menu, home deals, builder and stores pages fall back to the sample seed data (`src/lib/sample-data.ts`) while the database isn't set up, so the customer site and chatbot can be demoed straight away. Ordering, rewards, Crew, Manager and demo login still need `setup-all.sql`.

**Tested:** the running dev server's /, /menu, /build and /stores show the sample deals, items, toppings and stores. Type check and lint pass.

## Refinement: own brand + no-login demo mode
**Prompt (verbatim):** "since this is a project for utech, i am not allowed to use wendys official trademarks, change them to JamWendy Burgers and create your own logo, to demonstrate to users i want a demo toddle switch at the bottom that can show all the features of the webapp without logging in thi sincludes ordering and points, build these features and make these cahnges"

**Built:**
- Rebranded to the fictional "JamWendy Burgers" with an original logo (burger on a gold sun, red ring, green lettuce), also used as the browser-tab icon. The supplied Wendy's logo file was removed.
- Renamed trademarked menu items and slogans: Dave's → Yaad Single/Double, Baconator → Bacon Boss, Frosty → Chill, Jr. Bacon Cheeseburger → Lil Bacon Cheeseburger, Honey Butter Chicken Biscuit → Honey Pepper, "Fresh, never frozen" → "Flame-grilled, yaad style". The database files were updated to match.
- A "Demo mode" switch at the bottom of every page. With it on, everything works with no login and no database: ordering with points, the live tracker, daily spin, deal codes, the Crew kitchen and stock screens, and the manager dashboard (30 days of generated sample data) with live AI insights. Demo data is kept in the browser and shared between tabs, so an order placed on the site appears on the Crew screen in another tab. The Crew screen can simulate a WhatsApp order, and marking an order ready shows the automatic "order ready" WhatsApp message.

**Weak spots found → fixed:** Next.js's developer badge covered the switch (moved to bottom-centre); the empty hero photo slot showed a broken image (now an illustrated burger); the staff pages triggered a Next.js loading-boundary warning (wrapped in `<Suspense>`); the tour pulled presenters back to the step's page after they paid at checkout (it now navigates only when the step changes).

**Tested:** a headless Chrome script (Playwright) on the dev server: switch on → banner and 1,620 pts; checkout with no login → order #1050 and +23 points; tracker auto-advances; the Crew tab shows #1050; simulated WhatsApp order #1051 flashes, and marking it ready shows the WhatsApp message; spin awards points; redeem shows a JW- code; stock alerts; AI insights returned 3 recommendations; account page; switch off removes the banner. With demo mode off, /crew still redirects to login. Build, type check and lint pass.

## Refinement: rename to Wellburger
**Prompt (verbatim):** "change the name to Wellburger and publish the new version"

**Built:** Renamed the fictional brand from "JamWendy Burgers" to "Wellburger" everywhere customers, staff or the AI see it: site title, header/footer wordmark, chatbot and WhatsApp bot, Crew app, stores page, demo phone mock-up, tour, database comments. Deal codes and the WhatsApp avatar changed from JW to WB. The logo artwork is unchanged (it has no lettering).

**Weak spot found → fixed:** "JamWendy" still contained "Wendy", which could read as a trademark reference; the new name removes it.

**Tested:** a search for "JamWendy" and "Wendy" in the app code finds nothing; build passes; the deployed site shows "Wellburger" on every page.
