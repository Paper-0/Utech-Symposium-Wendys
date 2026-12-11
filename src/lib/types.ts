export type Category = "burgers" | "chicken" | "sides" | "frosty" | "drinks" | "breakfast" | "extras";
export type Tier = "bronze" | "silver" | "gold";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "burgers", label: "Burgers" },
  { id: "chicken", label: "Chicken" },
  { id: "sides", label: "Sides" },
  { id: "frosty", label: "Frosty" },
  { id: "drinks", label: "Drinks" },
  { id: "breakfast", label: "Breakfast" },
  { id: "extras", label: "Extras" },
];

export const ALLERGENS = ["gluten", "dairy", "egg", "soy", "sesame"] as const;

export type MenuItem = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string | null;
  price_jmd: number;
  calories: number;
  allergens: string[];
  stock: number;
  low_stock_at: number;
  is_available: boolean;
};

export type Deal = {
  id: string;
  title: string;
  description: string | null;
  discount_type: "percent" | "fixed" | "free_item";
  discount_value: number;
  target_categories: string[];
  min_tier: Tier;
  birthday_only: boolean;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
};

export const jmd = (n: number) => "J$" + n.toLocaleString("en-US");

export const PARISHES = [
  "Kingston", "St. Andrew", "St. Catherine", "Clarendon", "Manchester", "St. Elizabeth", "Westmoreland",
  "Hanover", "St. James", "Trelawny", "St. Ann", "St. Mary", "Portland", "St. Thomas",
];

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  parish: string | null;
  birthday: string | null;
  points: number;
  tier: Tier;
  role: "customer" | "crew" | "manager";
  is_demo: boolean;
  last_spin_date: string | null;
};

export type Preferences = {
  user_id: string;
  favourite_categories: string[];
  allergens: string[];
  preferred_store_id: string | null;
  deal_alerts: boolean;
};

export type Store = { id: string; name: string; parish: string; address: string | null; lat: number; lng: number; hours: string | null };

export type LedgerRow = { id: number; delta: number; reason: string | null; created_at: string };
export type Redemption = { id: string; code: string; redeemed_at: string; title: string };

// Tier thresholds (must match apply_points() in schema.sql)
export const TIERS: { id: Tier; min: number }[] = [
  { id: "bronze", min: 0 },
  { id: "silver", min: 1500 },
  { id: "gold", min: 4000 },
];

/** Today's date (YYYY-MM-DD) in Jamaica time, matching daily_spin(). */
export const jamaicaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Jamaica" });

export type OrderStatus = "received" | "grilling" | "ready" | "collected";
export const ORDER_STEPS: { id: OrderStatus; label: string }[] = [
  { id: "received", label: "Order received" },
  { id: "grilling", label: "On the grill" },
  { id: "ready", label: "Ready for pickup" },
  { id: "collected", label: "Collected" },
];
export type OrderLine = { slug: string; name: string; qty: number; extras: string[]; unit_jmd: number; line_jmd: number };
export type Order = {
  id: string;
  order_no: number;
  user_id: string | null;
  channel: "web" | "whatsapp";
  customer_name: string | null;
  customer_phone: string | null;
  store_id: string | null;
  items: OrderLine[];
  total_jmd: number;
  status: OrderStatus;
  pickup_time: string | null;
  created_at: string;
  stores?: { name: string; address: string | null } | null;
};
