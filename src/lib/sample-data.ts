// GENERATED from supabase/seed.sql: fallback so the AI bots still work before the database is set up.
import type { Deal, MenuItem, Store } from "./types";

export const SAMPLE_MENU: MenuItem[] = [
 {
  "id": "daves-single",
  "slug": "daves-single",
  "name": "Dave's Single",
  "category": "burgers",
  "description": "Quarter-pound fresh beef, cheese, lettuce, tomato, pickle, onion.",
  "price_jmd": 1150,
  "calories": 590,
  "allergens": [
   "gluten",
   "dairy",
   "egg",
   "sesame"
  ],
  "stock": 60,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "daves-double",
  "slug": "daves-double",
  "name": "Dave's Double",
  "category": "burgers",
  "description": "Two fresh beef patties stacked with cheese. Big hunger energy.",
  "price_jmd": 1550,
  "calories": 850,
  "allergens": [
   "gluten",
   "dairy",
   "egg",
   "sesame"
  ],
  "stock": 40,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "baconator",
  "slug": "baconator",
  "name": "Baconator",
  "category": "burgers",
  "description": "Two patties, six strips of bacon, cheese. No veg, no apologies.",
  "price_jmd": 1750,
  "calories": 960,
  "allergens": [
   "gluten",
   "dairy",
   "egg",
   "sesame"
  ],
  "stock": 8,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "jr-bacon-cheeseburger",
  "slug": "jr-bacon-cheeseburger",
  "name": "Jr. Bacon Cheeseburger",
  "category": "burgers",
  "description": "Small burger, big bacon flavour.",
  "price_jmd": 750,
  "calories": 380,
  "allergens": [
   "gluten",
   "dairy",
   "egg",
   "sesame"
  ],
  "stock": 70,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "build-your-own",
  "slug": "build-your-own",
  "name": "Build-Your-Own Burger",
  "category": "burgers",
  "description": "Start with one patty on a toasted bun, then stack it your way.",
  "price_jmd": 900,
  "calories": 450,
  "allergens": [
   "gluten",
   "sesame"
  ],
  "stock": 80,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "spicy-chicken",
  "slug": "spicy-chicken",
  "name": "Spicy Chicken Sandwich",
  "category": "chicken",
  "description": "Crispy chicken with a peppery kick. Scotch-bonnet approved.",
  "price_jmd": 1250,
  "calories": 490,
  "allergens": [
   "gluten",
   "egg",
   "soy"
  ],
  "stock": 45,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "classic-chicken",
  "slug": "classic-chicken",
  "name": "Classic Chicken Sandwich",
  "category": "chicken",
  "description": "Juicy crispy fillet, mayo, lettuce, tomato.",
  "price_jmd": 1150,
  "calories": 480,
  "allergens": [
   "gluten",
   "egg",
   "soy"
  ],
  "stock": 45,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "nuggets-10",
  "slug": "nuggets-10",
  "name": "10pc Crispy Nuggets",
  "category": "chicken",
  "description": "Golden, crispy, very dippable.",
  "price_jmd": 1100,
  "calories": 460,
  "allergens": [
   "gluten",
   "soy"
  ],
  "stock": 50,
  "low_stock_at": 10,
  "is_available": true
 },
 {
  "id": "fries-medium",
  "slug": "fries-medium",
  "name": "Medium Fries",
  "category": "sides",
  "description": "Natural-cut, sea salt.",
  "price_jmd": 450,
  "calories": 350,
  "allergens": [],
  "stock": 120,
  "low_stock_at": 20,
  "is_available": true
 },
 {
  "id": "chili",
  "slug": "chili",
  "name": "Chili",
  "category": "sides",
  "description": "Hearty beef chili. Comfort in a cup.",
  "price_jmd": 600,
  "calories": 240,
  "allergens": [],
  "stock": 6,
  "low_stock_at": 8,
  "is_available": true
 },
 {
  "id": "baked-potato",
  "slug": "baked-potato",
  "name": "Sour Cream & Chive Baked Potato",
  "category": "sides",
  "description": "Fluffy baked potato, sour cream, chives.",
  "price_jmd": 550,
  "calories": 310,
  "allergens": [
   "dairy"
  ],
  "stock": 30,
  "low_stock_at": 8,
  "is_available": true
 },
 {
  "id": "frosty-chocolate",
  "slug": "frosty-chocolate",
  "name": "Chocolate Frosty",
  "category": "frosty",
  "description": "The legendary thick, cold, chocolatey treat.",
  "price_jmd": 450,
  "calories": 350,
  "allergens": [
   "dairy"
  ],
  "stock": 90,
  "low_stock_at": 15,
  "is_available": true
 },
 {
  "id": "frosty-vanilla",
  "slug": "frosty-vanilla",
  "name": "Vanilla Frosty",
  "category": "frosty",
  "description": "Smooth and creamy. Try dipping your fries.",
  "price_jmd": 450,
  "calories": 340,
  "allergens": [
   "dairy"
  ],
  "stock": 90,
  "low_stock_at": 15,
  "is_available": true
 },
 {
  "id": "fountain-drink",
  "slug": "fountain-drink",
  "name": "Fountain Drink",
  "category": "drinks",
  "description": "Ice-cold soda, medium.",
  "price_jmd": 300,
  "calories": 210,
  "allergens": [],
  "stock": 200,
  "low_stock_at": 20,
  "is_available": true
 },
 {
  "id": "lemonade",
  "slug": "lemonade",
  "name": "Fresh Lemonade",
  "category": "drinks",
  "description": "Squeezed sweet and tangy.",
  "price_jmd": 400,
  "calories": 240,
  "allergens": [],
  "stock": 0,
  "low_stock_at": 10,
  "is_available": false
 },
 {
  "id": "water",
  "slug": "water",
  "name": "Bottled Water",
  "category": "drinks",
  "description": "Stay hydrated, mi friend.",
  "price_jmd": 200,
  "calories": 0,
  "allergens": [],
  "stock": 150,
  "low_stock_at": 20,
  "is_available": true
 },
 {
  "id": "breakfast-baconator",
  "slug": "breakfast-baconator",
  "name": "Breakfast Baconator",
  "category": "breakfast",
  "description": "Sausage, bacon, egg and cheese on a bun.",
  "price_jmd": 1200,
  "calories": 730,
  "allergens": [
   "gluten",
   "dairy",
   "egg"
  ],
  "stock": 35,
  "low_stock_at": 8,
  "is_available": true
 },
 {
  "id": "honey-butter-chicken-biscuit",
  "slug": "honey-butter-chicken-biscuit",
  "name": "Honey Butter Chicken Biscuit",
  "category": "breakfast",
  "description": "Crispy chicken on a buttery biscuit with honey butter.",
  "price_jmd": 850,
  "calories": 500,
  "allergens": [
   "gluten",
   "dairy",
   "egg",
   "soy"
  ],
  "stock": 35,
  "low_stock_at": 8,
  "is_available": true
 },
 {
  "id": "extra-patty",
  "slug": "extra-patty",
  "name": "Extra Patty",
  "category": "extras",
  "description": "Another fresh beef patty.",
  "price_jmd": 400,
  "calories": 240,
  "allergens": [],
  "stock": 100,
  "low_stock_at": 15,
  "is_available": true
 },
 {
  "id": "extra-bacon",
  "slug": "extra-bacon",
  "name": "Bacon",
  "category": "extras",
  "description": "Two crispy strips.",
  "price_jmd": 250,
  "calories": 90,
  "allergens": [],
  "stock": 100,
  "low_stock_at": 15,
  "is_available": true
 },
 {
  "id": "extra-cheese",
  "slug": "extra-cheese",
  "name": "Cheese Slice",
  "category": "extras",
  "description": "American cheese.",
  "price_jmd": 150,
  "calories": 70,
  "allergens": [
   "dairy"
  ],
  "stock": 100,
  "low_stock_at": 15,
  "is_available": true
 },
 {
  "id": "jalapenos",
  "slug": "jalapenos",
  "name": "Jalapeños",
  "category": "extras",
  "description": "Bring the heat.",
  "price_jmd": 120,
  "calories": 5,
  "allergens": [],
  "stock": 100,
  "low_stock_at": 15,
  "is_available": true
 }
];

export const SAMPLE_STORES: Store[] = [
 {
  "id": "11111111-0000-4000-8000-000000000001",
  "name": "Half Way Tree",
  "parish": "St. Andrew",
  "address": "Sample address, Half Way Tree Rd",
  "lat": 18.0123,
  "lng": -76.799,
  "hours": "Daily 7am-11pm"
 },
 {
  "id": "11111111-0000-4000-8000-000000000002",
  "name": "Portmore",
  "parish": "St. Catherine",
  "address": "Sample address, Portmore Pines",
  "lat": 17.96,
  "lng": -76.87,
  "hours": "Daily 7am-10pm"
 },
 {
  "id": "11111111-0000-4000-8000-000000000003",
  "name": "Montego Bay",
  "parish": "St. James",
  "address": "Sample address, Hip Strip",
  "lat": 18.4762,
  "lng": -77.8939,
  "hours": "Daily 7am-12am"
 },
 {
  "id": "11111111-0000-4000-8000-000000000004",
  "name": "Mandeville",
  "parish": "Manchester",
  "address": "Sample address, Manchester Rd",
  "lat": 18.042,
  "lng": -77.507,
  "hours": "Daily 7am-10pm"
 },
 {
  "id": "11111111-0000-4000-8000-000000000005",
  "name": "Ocho Rios",
  "parish": "St. Ann",
  "address": "Sample address, Main St",
  "lat": 18.4074,
  "lng": -77.1031,
  "hours": "Daily 7am-11pm"
 }
];

export const SAMPLE_DEALS: Deal[] = [
 {
  "id": "22222222-0000-4000-8000-000000000001",
  "title": "Birthday Frosty on us",
  "description": "Happy birthday! Enjoy a free Frosty any day this month.",
  "discount_type": "free_item",
  "discount_value": 0.0,
  "target_categories": [],
  "min_tier": "bronze",
  "birthday_only": true,
  "starts_at": "2026-01-01T00:00:00Z",
  "ends_at": null,
  "is_active": true
 },
 {
  "id": "22222222-0000-4000-8000-000000000002",
  "title": "Gold Member 20% off",
  "description": "20% off your whole order. You earned it.",
  "discount_type": "percent",
  "discount_value": 20.0,
  "target_categories": [],
  "min_tier": "gold",
  "birthday_only": false,
  "starts_at": "2026-01-01T00:00:00Z",
  "ends_at": null,
  "is_active": true
 },
 {
  "id": "22222222-0000-4000-8000-000000000003",
  "title": "Burger Lovers J$300 off",
  "description": "J$300 off any burger. Stack it high.",
  "discount_type": "fixed",
  "discount_value": 300.0,
  "target_categories": [
   "burgers"
  ],
  "min_tier": "bronze",
  "birthday_only": false,
  "starts_at": "2026-01-01T00:00:00Z",
  "ends_at": null,
  "is_active": true
 },
 {
  "id": "22222222-0000-4000-8000-000000000004",
  "title": "Frosty Friday 2-for-1",
  "description": "Two Frosties for the price of one.",
  "discount_type": "free_item",
  "discount_value": 0.0,
  "target_categories": [
   "frosty"
  ],
  "min_tier": "bronze",
  "birthday_only": false,
  "starts_at": "2026-01-01T00:00:00Z",
  "ends_at": null,
  "is_active": true
 },
 {
  "id": "22222222-0000-4000-8000-000000000005",
  "title": "J$200 off orders over J$2,000",
  "description": "Feeding the crew? We've got you.",
  "discount_type": "fixed",
  "discount_value": 200.0,
  "target_categories": [],
  "min_tier": "bronze",
  "birthday_only": false,
  "starts_at": "2026-01-01T00:00:00Z",
  "ends_at": null,
  "is_active": true
 },
 {
  "id": "22222222-0000-4000-8000-000000000006",
  "title": "Free fries with any sandwich",
  "description": "Add medium fries free with any burger or chicken sandwich.",
  "discount_type": "free_item",
  "discount_value": 0.0,
  "target_categories": [],
  "min_tier": "bronze",
  "birthday_only": false,
  "starts_at": "2026-01-01T00:00:00Z",
  "ends_at": null,
  "is_active": true
 }
];
