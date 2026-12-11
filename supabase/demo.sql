-- DEMO DATA (sample only). Steps:
--   1) Sign up the demo account in the app (turn off "Confirm email" first).
--   2) Put its email on the line marked CHANGE ME and set DEMO_EMAIL / DEMO_PASSWORD in .env.local + Vercel.
--   3) Run after schema.sql + seed.sql. Safe to re-run (wipes previous sample data first).
do $$
declare
  v_email text := 'demo@example.com';   -- <<< CHANGE ME
  v_uid uuid;
  v_today date := (now() at time zone 'America/Jamaica')::date;
  v_stores uuid[] := array[
    '11111111-0000-4000-8000-000000000001','11111111-0000-4000-8000-000000000001','11111111-0000-4000-8000-000000000002',
    '11111111-0000-4000-8000-000000000003','11111111-0000-4000-8000-000000000004','11111111-0000-4000-8000-000000000005']::uuid[];
  -- weighted picks (repeats = more popular / busier)
  v_pop text[] := array['fries-medium','fries-medium','fries-medium','fries-medium','daves-single','daves-single','daves-single',
    'frosty-chocolate','frosty-chocolate','frosty-chocolate','fountain-drink','fountain-drink','fountain-drink','spicy-chicken','spicy-chicken',
    'baconator','baconator','nuggets-10','nuggets-10','daves-double','daves-double','jr-bacon-cheeseburger','jr-bacon-cheeseburger',
    'classic-chicken','frosty-vanilla','chili','baked-potato','water'];
  v_breakfast text[] := array['breakfast-baconator','honey-butter-chicken-biscuit','fountain-drink','water'];
  v_hours int[] := array[7,8,9,10,11,11,12,12,12,12,13,13,13,14,15,16,17,17,18,18,18,19,19,20,21,22];
  v_names text[] := array['Kemar','Shanice','Andre','Tia','Damion','Alicia','Rohan','Kimberly','Jordan','Tanesha','Omar','Brianna','Dwayne','Latoya','Marlon','Simone'];
  v_q text[] := array['What time does Portmore close?','Feed 3 of us under J$4,000','Is the Frosty dairy-free?','Any deals today?','menu','status',
    'Do you deliver?','How much is a Baconator?','Which burgers have no sesame?','I want 2 spicy chicken for pickup at Half Way Tree'];
  v_a text[] := array['Portmore is open daily 7am to 10pm.','Try 3 Jr. Bacon Cheeseburgers + 3 Medium Fries: J$3,600 total.',
    'No, the Frosty contains dairy. Our fountain drinks and water are dairy-free.','Burger Lovers J$300 off, Frosty Friday 2-for-1 and J$200 off orders over J$2,000!',
    '(menu list sent)','Order #1042: On the grill. Track it live at the link.','Sorry, we are pickup only, no delivery.','The Baconator is J$1,750 (960 cal).',
    'All our burgers come on a sesame bun, sorry! Try the Chili or Baked Potato.','2× Spicy Chicken Sandwich at Half Way Tree. Total: J$2,500. Reply YES to confirm.'];
  d int; k int; n int; j int; v_dow int; v_h int; v_at timestamptz; v_slug text; v_qty int;
  v_name text; v_price int; v_items jsonb; v_total int; v_ch text; v_status text; v_sess text; v_idx int;
begin
  select id into v_uid from auth.users where lower(email) = lower(v_email);
  if v_uid is null then raise exception 'No user with email %: sign up in the app first, then edit v_email', v_email; end if;

  -- ---------- clean previous demo data ----------
  delete from public.orders where user_id = v_uid or (user_id is null and customer_phone like '1876555%') or (user_id is null and channel = 'web' and customer_phone is null and customer_name like '% (sample)');
  delete from public.chat_messages where session_id like 'demo-%';
  delete from public.deal_redemptions where user_id = v_uid;
  delete from public.points_ledger where user_id = v_uid;

  -- ---------- demo profile: Silver, close to Gold, birthday this month, manager ----------
  update public.profiles set full_name = coalesce(nullif(full_name, ''), 'Demo Customer'), phone = '18765550100', parish = 'St. Andrew',
    birthday = make_date(1999, extract(month from v_today)::int, 15), points = 0, tier = 'bronze',
    role = 'manager', is_demo = true, last_spin_date = null
  where id = v_uid;
  insert into public.preferences (user_id, favourite_categories, allergens, preferred_store_id, deal_alerts)
  values (v_uid, '{burgers,frosty}', '{}', '11111111-0000-4000-8000-000000000001', true)
  on conflict (user_id) do update set favourite_categories = excluded.favourite_categories, allergens = excluded.allergens,
    preferred_store_id = excluded.preferred_store_id, deal_alerts = excluded.deal_alerts;

  -- points history → 3,650 (Silver; 350 to Gold). The trigger updates points + tier.
  insert into public.points_ledger (user_id, delta, reason, created_at) values
    (v_uid, 200, 'Welcome bonus', now() - interval '58 days'),
    (v_uid, 380, 'Order (in store)', now() - interval '52 days'), (v_uid, 420, 'Order (in store)', now() - interval '45 days'),
    (v_uid, 25, 'Daily spin', now() - interval '40 days'), (v_uid, 510, 'Order (app)', now() - interval '33 days'),
    (v_uid, 290, 'Order (app)', now() - interval '26 days'), (v_uid, 40, 'Daily spin', now() - interval '21 days'),
    (v_uid, 640, 'Order (app)', now() - interval '17 days'), (v_uid, 330, 'Order (WhatsApp)', now() - interval '11 days'),
    (v_uid, 15, 'Daily spin', now() - interval '8 days'), (v_uid, 450, 'Order (app)', now() - interval '5 days'),
    (v_uid, 300, 'Order (app)', now() - interval '2 days'), (v_uid, 50, 'Daily spin', now() - interval '1 day');

  insert into public.deal_redemptions (user_id, deal_id, code, redeemed_at) values
    (v_uid, '22222222-0000-4000-8000-000000000003', 'WJ-DEMO01', now() - interval '12 days'),
    (v_uid, '22222222-0000-4000-8000-000000000006', 'WJ-DEMO02', now() - interval '5 days');

  -- ---------- ~30 days of sample orders, both channels (WhatsApp share grows over the month) ----------
  for d in 0..29 loop
    v_dow := extract(dow from v_today - d)::int;
    n := 28 + case v_dow when 5 then 14 when 6 then 18 when 0 then 8 else 0 end + floor(random() * 10)::int;
    for k in 1..n loop
      v_h := v_hours[1 + floor(random() * array_length(v_hours, 1))::int];
      v_at := ((v_today - d) + make_time(v_h, floor(random() * 60)::int, 0)) at time zone 'America/Jamaica';
      continue when v_at > now();
      v_items := '[]'; v_total := 0;
      for j in 1..(1 + floor(random() * 3)::int) loop
        v_slug := case when v_h < 11 and random() < 0.6 then v_breakfast[1 + floor(random() * 4)::int]
                       else v_pop[1 + floor(random() * array_length(v_pop, 1))::int] end;
        v_qty := case when random() < 0.8 then 1 else 2 end;
        select name, price_jmd into v_name, v_price from public.menu_items where slug = v_slug;
        v_items := v_items || jsonb_build_object('slug', v_slug, 'name', v_name, 'qty', v_qty, 'extras', '[]'::jsonb,
                                                 'unit_jmd', v_price, 'line_jmd', v_price * v_qty);
        v_total := v_total + v_price * v_qty;
      end loop;
      v_ch := case when random() < 0.18 + 0.2 * (29 - d) / 29.0 then 'whatsapp' else 'web' end;
      -- today's most recent orders are still in the kitchen
      v_status := case when now() - v_at < interval '8 minutes' then 'received'
                       when now() - v_at < interval '18 minutes' then 'grilling'
                       when now() - v_at < interval '30 minutes' then 'ready' else 'collected' end;
      insert into public.orders (user_id, channel, customer_name, customer_phone, store_id, items, total_jmd, status, pickup_time, created_at)
      values (null, v_ch, v_names[1 + floor(random() * 16)::int] || ' (sample)',
              case when v_ch = 'whatsapp' then '1876555' || lpad(floor(random() * 10000)::text, 4, '0') end,
              v_stores[1 + floor(random() * 6)::int], v_items, v_total, v_status, v_at + interval '15 minutes', v_at);
    end loop;

    -- bot enquiries (website + WhatsApp)
    for k in 1..(6 + floor(random() * 8)::int) loop
      v_idx := 1 + floor(random() * 10)::int;
      v_ch := case when random() < 0.4 then 'whatsapp' else 'web' end;
      v_sess := 'demo-' || md5(random()::text);
      v_at := ((v_today - d) + make_time(v_hours[1 + floor(random() * 26)::int], floor(random() * 60)::int, 0)) at time zone 'America/Jamaica';
      continue when v_at > now();
      insert into public.chat_messages (channel, session_id, role, content, created_at) values
        (v_ch, v_sess, 'user', v_q[v_idx], v_at), (v_ch, v_sess, 'assistant', v_a[v_idx], v_at + interval '3 seconds');
    end loop;
  end loop;

  -- ---------- stock: healthy, with a couple of low-stock items for the alerts ----------
  update public.menu_items set stock = greatest(stock, low_stock_at + 25), is_available = true where slug not in ('baconator', 'chili', 'lemonade');
  update public.menu_items set stock = 6, is_available = true where slug = 'baconator';
  update public.menu_items set stock = 4, is_available = true where slug = 'chili';
  update public.menu_items set stock = 0, is_available = false where slug = 'lemonade';

  -- ---------- baseline for reset_demo() ----------
  insert into public.demo_baseline (user_id, taken_at, profile, prefs, stock)
  values (v_uid, now(),
    (select to_jsonb(p) from public.profiles p where id = v_uid),
    (select to_jsonb(pr) from public.preferences pr where user_id = v_uid),
    (select jsonb_agg(jsonb_build_object('slug', slug, 'stock', stock, 'is_available', is_available)) from public.menu_items))
  on conflict (user_id) do update set taken_at = excluded.taken_at, profile = excluded.profile, prefs = excluded.prefs, stock = excluded.stock;

  raise notice 'Demo ready for % (Silver, 3,650 points, manager).', v_email;
end $$;
