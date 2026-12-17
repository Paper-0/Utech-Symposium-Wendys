// Guided tour script. Each step: the page to open, the data-tour element to spotlight, and the caption.
export type TourStep = {
  route: string;
  tourId: string | null;     // null = no spotlight (centered caption)
  title: string;
  text: string;
  match?: string;            // pathname prefix that also counts as "on the route"
  action?: "open-chat" | "fill-cart" | "phone";
};

export const STEPS: TourStep[] = [
  { route: "/", tourId: "hero", title: "One platform for Wellburger",
    text: "A customer website, an AI chatbot, WhatsApp ordering, a Crew app and a manager dashboard, all on one shared database." },
  { route: "/menu", tourId: "menu-filters", title: "Smart menu",
    text: "Filter by category, calories and allergens. Saved allergens apply automatically, and sold-out items update live from the kitchen." },
  { route: "/menu", tourId: "chatbot-panel", action: "open-chat", title: "AI chatbot",
    text: "Customers ask in plain language: \"feed 3 under J$4,000\". Gemini answers from the live menu, respects allergens and adds items to the cart in one tap." },
  { route: "/build", tourId: "burger-builder", title: "Build your burger",
    text: "Stack patties and toppings. Price and calories update live. Every order is re-priced on the server." },
  { route: "/cart", tourId: "cart-page", action: "fill-cart", title: "Cart",
    text: "Saved on the device, with quantities and a running total." },
  { route: "/checkout", tourId: "payment", action: "fill-cart", title: "Checkout with Lynk",
    text: "Pick a store and pickup time, pay with Lynk, card or cash at pickup (simulated). The order uses the same pricing and stock logic as WhatsApp." },
  { route: "/orders/latest", match: "/orders/", tourId: "tracker", title: "Live order tracker",
    text: "Status updates arrive in real time through Supabase Realtime. In demo mode the kitchen moves the order along every 8 seconds." },
  { route: "/rewards", tourId: "spin", title: "Rewards and daily spin",
    text: "Points, an animated tier bar, a member QR card and a once-a-day spin. Points are written by the server only." },
  { route: "/rewards", tourId: "my-deals", title: "Personal deals",
    text: "Deals matched to tier, favourite categories and birthday month. Redeeming gives a code and QR for the counter." },
  { route: "/rewards", tourId: null, action: "phone", title: "WhatsApp + AI ordering",
    text: "Customers order by chatting on WhatsApp. The same AI takes the order, the server prices it, it lands in the kitchen and the tracker, and an automatic message says when it's ready." },
  { route: "/crew", tourId: "kitchen", title: "Crew app: kitchen display",
    text: "An installable tablet app. Web and WhatsApp orders arrive live with a flash and chime; one tap moves them along." },
  { route: "/crew/stock", tourId: "low-stock", title: "Crew app: stock",
    text: "Adjust counts and mark items sold out. The menu and both bots update instantly, and low-stock alerts flag what to reorder." },
  { route: "/manager", tourId: "kpis", title: "Manager dashboard",
    text: "Revenue, orders, average order value and loyalty, plus charts by day, hour, item and channel." },
  { route: "/manager", tourId: "forecast", title: "Demand forecast",
    text: "Tomorrow's orders by hour from the last 4 same weekdays, with a prep plan so the kitchen cooks to demand and wastes less." },
  { route: "/manager", tourId: "ai-insights", title: "AI insights",
    text: "One tap sends aggregated numbers (never customer data) to the AI and returns three practical recommendations." },
  { route: "/", tourId: null, title: "Productivity · Competitiveness · Sustainability",
    text: "Faster service with less staff time on enquiries, new sales channels, and less food waste through forecasting. Thank you!" },
];
