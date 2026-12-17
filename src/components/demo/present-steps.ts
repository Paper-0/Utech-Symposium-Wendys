// Presenter mode script: slides + live demo steps, who speaks, and what they say.
// The "say" notes show only in the speaker-notes window, never on the shared screen.
import { STEPS } from "./tour-steps";

export type SlideId = "title" | "jamaica" | "challenges" | "platform" | "syllabus" | "impact" | "cost" | "prompts" | "close";
export type Speaker = 1 | 2 | 3 | 4 | 5;

/** Shape shared by the visitor tour and the presentation (DemoBar runs either list). */
export type BaseStep = {
  route?: string;            // omitted on slides = stay on the current page
  tourId: string | null;
  title: string;
  text: string;
  match?: string;
  action?: "open-chat" | "fill-cart" | "phone";
  slide?: SlideId;
};
export type PresentStep = BaseStep & { speaker: Speaker; secs: number; say: string[]; doNext?: string };

/** The business studied in the group proposal. Change this one line if your lecturer wants it unnamed. */
export const CASE_STUDY = "Wendy's Jamaica";
/** Shown on the title slide. */
export const TEAM = ["Trishele Nichols", "Junior Hutchinson", "Shevonne Dixon", "Jordan Rerrie", "Nickaylia Mcghie"];
/** Who presents each segment: fill in the names once the group decides. */
export const PRESENTERS: Record<Speaker, { name: string; part: string; color: string }> = {
  1: { name: "", part: "The problem", color: "#e2203d" },
  2: { name: "", part: "Solution + website + chatbot", color: "#257de0" },
  3: { name: "", part: "Ordering, loyalty, WhatsApp", color: "#1f9d55" },
  4: { name: "", part: "Crew app, analytics, concepts", color: "#b7791f" },
  5: { name: "", part: "Impact, cost, prompts, close", color: "#8b5cf6" },
};
export const speakerName = (s: Speaker) => PRESENTERS[s].name || `Presenter ${s}`;

const T = (key: string) => {
  const s = STEPS.find((x) => (x.tourId ?? x.action) === key);
  if (!s) throw new Error(`Tour step "${key}" missing`);
  return s;
};

export const PRESENTATION: PresentStep[] = [
  // ── Presenter 1: the problem ──
  { route: "/", tourId: null, slide: "title", title: "Wellburger", text: "", speaker: 1, secs: 20,
    say: [
      "Good afternoon. We are a CIT3021 group from UTech, and our business is Wendy's Jamaica.",
      "Our prototype is called Wellburger. It is a fictional brand, so we use no Wendy's logos or trademarks, but every feature is designed for Wendy's Jamaica's restaurants.",
      "Over the next 13 minutes, five of us will show working technology, not slides about technology.",
    ] },
  { route: "/", tourId: null, slide: "jamaica", title: "Why it matters for Jamaica", text: "", speaker: 1, secs: 40,
    say: [
      "First, why this matters for Jamaica. The Jamaica Productivity Centre found that from 2001 to 2019, labour productivity fell 0.6% a year, capital productivity 0.2% a year and total factor productivity 0.4% a year.",
      "A big reason is manual processes and slow technology adoption, especially in small and medium businesses.",
      "The good news: 97.2% of Jamaicans have a mobile phone. Customers are already reachable digitally, and AI and no-code tools now make modernising cheap.",
    ] },
  { route: "/", tourId: null, slide: "challenges", title: "The business and its challenges", text: "", speaker: 1, secs: 55,
    say: [
      "Wendy's Jamaica runs 10 restaurants, operated by GARA Restaurants since 2019, serving walk-in, drive-thru and delivery customers.",
      "One: peak-hour bottlenecks at busy branches like Constant Spring, Barbican and Portmore, because cashiers key in every order and handle cash.",
      "Two: the tills are not linked to the stock room, so staff count by hand, restock late and waste food.",
      "Three: almost every sale is anonymous, so there is no customer data to personalise deals.",
      "Four: about 40% of Jamaicans are underbanked and 42.9% of adults do not use digital payments, so a card-only app would shut people out.",
      "Meanwhile KFC Jamaica already takes website and WhatsApp orders at 36 restaurants. Hand over: \"Presenter 2 will show our solution.\"",
    ] },

  // ── Presenter 2: solution, website, chatbot ──
  { route: "/", tourId: null, slide: "platform", title: "One integrated platform", text: "", speaker: 2, secs: 40,
    say: [
      "Our solution is one platform: six technologies sharing one cloud database.",
      "Customers order on the website, through the AI chatbot or on WhatsApp. Every order goes through the same server, which prices it, checks stock and awards points.",
      "Orders appear instantly on the Crew app in the kitchen, and every sale feeds the manager dashboard. Follow one WhatsApp order along the bottom of the slide.",
      "We built all of it by prompting AI tools in plain English. Presenter 5 shows how at the end.",
    ] },
  { ...T("hero"), title: "Website built with AI", speaker: 2, secs: 20,
    text: "The customer website: menu, deals, rewards and ordering, generated from plain-English prompts with an AI coding agent.",
    say: [
      "This is the customer website. It was built entirely from prompts with an AI coding agent. Nobody on our team wrote code by hand.",
      "It promotes the menu, deals and rewards, and works on any phone.",
    ] },
  { ...T("menu-filters"), speaker: 2, secs: 30,
    say: [
      "The smart menu filters by category, calories and allergens.",
      "If a customer saves an allergy in their profile, the filter applies automatically.",
      "Sold-out items update live, because the kitchen's stock screen feeds this page.",
    ],
    doNext: "Tap an allergen such as dairy and let the items disappear, then tap it again." },
  { ...T("chatbot-panel"), speaker: 2, secs: 40,
    say: [
      "This is our AI chatbot, powered by Google Gemini. Watch: \"Feed 3 under J$4,000\".",
      "It answers from the live menu and prices. Our server checks the total, because in testing we caught the AI adding up wrong.",
      "One tap adds the suggestion to the cart. It respects allergies and politely refuses off-topic questions.",
      "Every question it answers is one less phone call for staff at peak hour.",
    ],
    doNext: "Click the \"Feed 3 under J$4,000\" chip and wait 1–3 seconds for the reply." },
  { ...T("burger-builder"), speaker: 2, secs: 20,
    say: [
      "Customers can also build their own burger. Price and calories update as they stack.",
      "The customer builds the order, so nothing gets lost at the counter. Hand over: \"Presenter 3 takes us through ordering.\"",
    ],
    doNext: "Add a patty and one topping." },

  // ── Presenter 3: ordering, loyalty, WhatsApp ──
  { ...T("cart-page"), speaker: 3, secs: 15,
    say: ["The cart is saved on the customer's device, with quantities and a running total."] },
  { ...T("payment"), speaker: 3, secs: 35,
    text: "Pick a store and pickup time, then pay with Lynk, card or cash at pickup (simulated). Same pricing and stock logic as WhatsApp.",
    say: [
      "At checkout the customer picks a store and a pickup time.",
      "They pay with a Lynk wallet, a card, or cash at pickup. Cash at pickup matters: nearly half of Jamaican adults do not use digital payments, but they can still order ahead and skip the line.",
      "Payments are simulated for the demo.",
    ],
    doNext: "Choose \"Cash at pickup\", click Place order, then press → once the tracker opens." },
  { ...T("tracker"), speaker: 3, secs: 25,
    say: [
      "The order is live. The tracker updates in real time: received, on the grill, ready.",
      "In demo mode the kitchen moves it along every 8 seconds. In real use the crew tap it on their tablet.",
      "Customers arrive when the food is ready, so the counter is less crowded.",
    ] },
  { ...T("spin"), speaker: 3, secs: 25,
    say: [
      "Every order earns points. Here are the points, a tier bar towards Gold, a member QR card and a daily spin.",
      "Only the server can award points, so they cannot be faked.",
    ],
    doNext: "Click Spin!" },
  { ...T("my-deals"), speaker: 3, secs: 20,
    say: [
      "Deals are personal: matched to the member's tier, favourite foods and birthday month. This is our CRM at work.",
      "Redeeming gives a code and a QR for the counter.",
    ],
    doNext: "Click Redeem on one deal." },
  { ...T("phone"), speaker: 3, secs: 40,
    say: [
      "Now WhatsApp, the app most Jamaicans already use. No download needed.",
      "The customer texts their order. The same AI reads it and confirms a total that our server calculates.",
      "When they reply YES the order goes straight to the kitchen, and when it is ready they get an automatic WhatsApp message.",
      "Hand over: \"Presenter 4 shows what happens in the kitchen.\"",
    ] },

  // ── Presenter 4: crew app, analytics, concepts ──
  { ...T("kitchen"), speaker: 4, secs: 35,
    say: [
      "This is the Crew app, an installable tablet app that replaces paper tickets.",
      "Web and WhatsApp orders arrive live with a flash and a chime. Each card shows its channel and how long it has waited.",
      "One tap moves an order from New to On the grill to Ready. Ready sends the customer's WhatsApp message automatically.",
    ],
    doNext: "Tap Kemar's WhatsApp order to move it along." },
  { ...T("low-stock"), speaker: 4, secs: 25,
    say: [
      "Staff adjust stock counts or mark an item sold out. The menu and both chatbots update instantly.",
      "Low-stock alerts tell the manager what to reorder before it runs out. This is the supply chain piece.",
    ] },
  { ...T("kpis"), speaker: 4, secs: 30,
    say: [
      "The manager dashboard: revenue, orders, average order value and loyalty, across all stores.",
      "Charts break sales down by day, hour, item and channel, web against WhatsApp. Every chart has a data table.",
      "These figures are sample data generated for the demo, not real Wendy's sales.",
    ] },
  { ...T("forecast"), speaker: 4, secs: 30,
    say: [
      "The demand forecast predicts tomorrow's orders by hour from the last four same weekdays.",
      "It gives the kitchen a prep plan, so they cook to demand and waste less food. This is our decision support system.",
    ] },
  { ...T("ai-insights"), speaker: 4, secs: 30,
    say: [
      "One tap sends only totals, never names or phone numbers, to the AI, and it returns three practical recommendations.",
      "That follows Jamaica's Data Protection Act 2020.",
    ],
    doNext: "Click Get AI insights (about 2–3 seconds)." },
  { tourId: null, slide: "syllabus", title: "Course concepts applied", text: "", speaker: 4, secs: 40,
    say: [
      "This is how the demo applies our course. Checkout is a transaction processing system. Accounts, loyalty and personal deals are CRM. Live stock and alerts are supply chain management.",
      "The dashboard is an MIS, the forecast is a decision support system and the KPI cards give an executive view.",
      "Across Porter's value chain we cover inbound logistics, operations, outbound logistics, marketing and sales, and service.",
      "The strategy is differentiation through convenience and personal service, backed by operational excellence. Hand over: \"Presenter 5 covers the value.\"",
    ] },

  // ── Presenter 5: impact, affordability, prompts, close ──
  { tourId: null, slide: "impact", title: "Impact: measured vs estimated", text: "", speaker: 5, secs: 55,
    say: [
      "First, what we actually measured when testing the prototype: the left column.",
      "Now the estimates. These are estimates, not results.",
      "If each restaurant gets 20 routine questions a day at 3 minutes each and the bots answer 70%, that frees about 21 staff hours a month per restaurant: about 210 hours across 10 restaurants, worth roughly J$89,000 a month at minimum wage.",
      "Studies of machine-learning forecasting report 14 to 52% fewer wasted meals. Our simpler forecast targets 10 to 15%.",
      "A pilot would confirm every number against a measured baseline.",
    ] },
  { tourId: null, slide: "cost", title: "Affordable and feasible", text: "", speaker: 5, secs: 45,
    say: [
      "Is it affordable? The whole chain runs on about US$65 a month, roughly J$10,000, for hosting, the database and the AI. WhatsApp includes free messages each month.",
      "That is about one-eighth of the estimated staff time saved. One-time costs are a tablet per kitchen and staff training.",
      "It is feasible because it rolls out in phases: cloud POS first, then a 6-week pilot of online and WhatsApp ordering at two Kingston restaurants, then kitchen screens, stock and forecasting, and in years 2 and 3 voice AI trained on Jamaican Patois.",
    ] },
  { tourId: null, slide: "prompts", title: "How we built it with AI", text: "", speaker: 5, secs: 40,
    say: [
      "We used AI throughout. Claude helped us plan and write a detailed build brief, Claude Code turned it into the app phase by phase, and Gemini powers the chatbots and insights.",
      "We did not accept the first output. Testing caught the AI adding up a WhatsApp order wrong, suggesting dairy to a dairy-avoiding customer, and claiming causes the data could not show.",
      "Each was fixed, so now the server, not the AI, controls prices and safety. Every prompt, problem and fix is in our prompt log.",
    ] },
  { tourId: null, slide: "close", title: "What it can do for Jamaica", text: "", speaker: 5, secs: 30,
    say: [
      "So what can this do for Jamaica? Freed-up staff time for productivity, new digital channels to compete, less waste for sustainability, and WhatsApp plus cash at pickup so no customer is left out.",
      "At about US$65 a month, the same toolkit works for any Jamaican restaurant or cookshop, not just big franchises.",
      "Thank you. Scan the code to try the demo yourself. We are happy to take your questions.",
    ] },
];

export const TOTAL_SECS = PRESENTATION.reduce((n, s) => n + s.secs, 0);
export const speakerSecs = (sp: Speaker) => PRESENTATION.filter((s) => s.speaker === sp).reduce((n, s) => n + s.secs, 0);
