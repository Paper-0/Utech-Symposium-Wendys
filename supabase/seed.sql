-- SAMPLE DATA ONLY: prices, stock, store addresses/coordinates and deals are made up
-- for the student concept demo. Run after schema.sql. Safe to re-run.

-- ---------- Stores (placeholder coordinates) ----------
insert into public.stores (id, name, parish, address, lat, lng, hours) values
  ('11111111-0000-4000-8000-000000000001', 'Half Way Tree', 'St. Andrew', 'Sample address, Half Way Tree Rd', 18.0123, -76.7990, 'Daily 7am-11pm'),
  ('11111111-0000-4000-8000-000000000002', 'Portmore', 'St. Catherine', 'Sample address, Portmore Pines', 17.9600, -76.8700, 'Daily 7am-10pm'),
  ('11111111-0000-4000-8000-000000000003', 'Montego Bay', 'St. James', 'Sample address, Hip Strip', 18.4762, -77.8939, 'Daily 7am-12am'),
  ('11111111-0000-4000-8000-000000000004', 'Mandeville', 'Manchester', 'Sample address, Manchester Rd', 18.0420, -77.5070, 'Daily 7am-10pm'),
  ('11111111-0000-4000-8000-000000000005', 'Ocho Rios', 'St. Ann', 'Sample address, Main St', 18.4074, -77.1031, 'Daily 7am-11pm')
on conflict (id) do nothing;

-- ---------- Menu (sample JMD prices + stock) ----------
insert into public.menu_items (slug, name, category, description, price_jmd, calories, allergens, stock, low_stock_at, is_available) values
  ('daves-single', 'Dave''s Single', 'burgers', 'Quarter-pound fresh beef, cheese, lettuce, tomato, pickle, onion.', 1150, 590, '{gluten,dairy,egg,sesame}', 60, 10, true),
  ('daves-double', 'Dave''s Double', 'burgers', 'Two fresh beef patties stacked with cheese. Big hunger energy.', 1550, 850, '{gluten,dairy,egg,sesame}', 40, 10, true),
  ('baconator', 'Baconator', 'burgers', 'Two patties, six strips of bacon, cheese. No veg, no apologies.', 1750, 960, '{gluten,dairy,egg,sesame}', 8, 10, true),
  ('jr-bacon-cheeseburger', 'Jr. Bacon Cheeseburger', 'burgers', 'Small burger, big bacon flavour.', 750, 380, '{gluten,dairy,egg,sesame}', 70, 10, true),
  ('build-your-own', 'Build-Your-Own Burger', 'burgers', 'Start with one patty on a toasted bun, then stack it your way.', 900, 450, '{gluten,sesame}', 80, 10, true),
  ('spicy-chicken', 'Spicy Chicken Sandwich', 'chicken', 'Crispy chicken with a peppery kick. Scotch-bonnet approved.', 1250, 490, '{gluten,egg,soy}', 45, 10, true),
  ('classic-chicken', 'Classic Chicken Sandwich', 'chicken', 'Juicy crispy fillet, mayo, lettuce, tomato.', 1150, 480, '{gluten,egg,soy}', 45, 10, true),
  ('nuggets-10', '10pc Crispy Nuggets', 'chicken', 'Golden, crispy, very dippable.', 1100, 460, '{gluten,soy}', 50, 10, true),
  ('fries-medium', 'Medium Fries', 'sides', 'Natural-cut, sea salt.', 450, 350, '{}', 120, 20, true),
  ('chili', 'Chili', 'sides', 'Hearty beef chili. Comfort in a cup.', 600, 240, '{}', 6, 8, true),
  ('baked-potato', 'Sour Cream & Chive Baked Potato', 'sides', 'Fluffy baked potato, sour cream, chives.', 550, 310, '{dairy}', 30, 8, true),
  ('frosty-chocolate', 'Chocolate Frosty', 'frosty', 'The legendary thick, cold, chocolatey treat.', 450, 350, '{dairy}', 90, 15, true),
  ('frosty-vanilla', 'Vanilla Frosty', 'frosty', 'Smooth and creamy. Try dipping your fries.', 450, 340, '{dairy}', 90, 15, true),
  ('fountain-drink', 'Fountain Drink', 'drinks', 'Ice-cold soda, medium.', 300, 210, '{}', 200, 20, true),
  ('lemonade', 'Fresh Lemonade', 'drinks', 'Squeezed sweet and tangy.', 400, 240, '{}', 0, 10, false),
  ('water', 'Bottled Water', 'drinks', 'Stay hydrated, mi friend.', 200, 0, '{}', 150, 20, true),
  ('breakfast-baconator', 'Breakfast Baconator', 'breakfast', 'Sausage, bacon, egg and cheese on a bun.', 1200, 730, '{gluten,dairy,egg}', 35, 8, true),
  ('honey-butter-chicken-biscuit', 'Honey Butter Chicken Biscuit', 'breakfast', 'Crispy chicken on a buttery biscuit with honey butter.', 850, 500, '{gluten,dairy,egg,soy}', 35, 8, true),
  ('extra-patty', 'Extra Patty', 'extras', 'Another fresh beef patty.', 400, 240, '{}', 100, 15, true),
  ('extra-bacon', 'Bacon', 'extras', 'Two crispy strips.', 250, 90, '{}', 100, 15, true),
  ('extra-cheese', 'Cheese Slice', 'extras', 'American cheese.', 150, 70, '{dairy}', 100, 15, true),
  ('jalapenos', 'Jalapeños', 'extras', 'Bring the heat.', 120, 5, '{}', 100, 15, true)
on conflict (slug) do nothing;

-- ---------- Deals (sample) ----------
insert into public.deals (id, title, description, discount_type, discount_value, target_categories, min_tier, birthday_only, ends_at) values
  ('22222222-0000-4000-8000-000000000001', 'Birthday Frosty on us', 'Happy birthday! Enjoy a free Frosty any day this month.', 'free_item', 0, '{}', 'bronze', true, now() + interval '365 days'),
  ('22222222-0000-4000-8000-000000000002', 'Gold Member 20% off', '20% off your whole order. You earned it.', 'percent', 20, '{}', 'gold', false, now() + interval '90 days'),
  ('22222222-0000-4000-8000-000000000003', 'Burger Lovers J$300 off', 'J$300 off any burger. Stack it high.', 'fixed', 300, '{burgers}', 'bronze', false, now() + interval '60 days'),
  ('22222222-0000-4000-8000-000000000004', 'Frosty Friday 2-for-1', 'Two Frosties for the price of one.', 'free_item', 0, '{frosty}', 'bronze', false, now() + interval '60 days'),
  ('22222222-0000-4000-8000-000000000005', 'J$200 off orders over J$2,000', 'Feeding the crew? We''ve got you.', 'fixed', 200, '{}', 'bronze', false, now() + interval '90 days'),
  ('22222222-0000-4000-8000-000000000006', 'Free fries with any sandwich', 'Add medium fries free with any burger or chicken sandwich.', 'free_item', 0, '{}', 'bronze', false, now() + interval '90 days')
on conflict (id) do nothing;
