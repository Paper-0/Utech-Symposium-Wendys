-- ONE-PASTE SETUP: schema + sample seed data. Paste all of this into Supabase > SQL Editor > Run.
-- Generated from schema.sql + seed.sql. Safe to re-run.

-- Wendy's Jamaica concept site: schema. Paste into the Supabase SQL editor.
-- Safe to re-run (if not exists / create or replace / drop policy if exists).

-- ============ TABLES ============
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parish text not null,
  address text,
  lat double precision,
  lng double precision,
  hours text
);

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  parish text,
  birthday date,
  points int not null default 0,
  tier text not null default 'bronze' check (tier in ('bronze','silver','gold')),
  role text not null default 'customer' check (role in ('customer','crew','manager')),
  is_demo boolean not null default false,
  last_spin_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.preferences (
  user_id uuid primary key references public.profiles on delete cascade,
  favourite_categories text[] not null default '{}',
  allergens text[] not null default '{}',
  preferred_store_id uuid references public.stores on delete set null,
  deal_alerts boolean not null default true
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('burgers','chicken','sides','frosty','drinks','breakfast','extras')),
  description text,
  price_jmd int not null check (price_jmd >= 0),
  calories int not null default 0,
  allergens text[] not null default '{}',
  stock int not null default 50 check (stock >= 0),
  low_stock_at int not null default 10,
  is_available boolean not null default true
);

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  discount_type text not null check (discount_type in ('percent','fixed','free_item')),
  discount_value numeric not null default 0,
  target_categories text[] not null default '{}',
  min_tier text not null default 'bronze' check (min_tier in ('bronze','silver','gold')),
  birthday_only boolean not null default false,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true
);

create table if not exists public.deal_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  deal_id uuid not null references public.deals on delete cascade,
  code text not null,
  redeemed_at timestamptz not null default now(),
  unique (user_id, deal_id)
);

create table if not exists public.points_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles on delete cascade,
  delta int not null,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity,  -- short number shown to customers
  user_id uuid references public.profiles on delete set null,  -- null for WhatsApp guests
  channel text not null default 'web' check (channel in ('web','whatsapp')),
  customer_name text,
  customer_phone text,
  store_id uuid references public.stores on delete set null,
  items jsonb not null,
  total_jmd int not null,
  status text not null default 'received' check (status in ('received','grilling','ready','collected')),
  pickup_time timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  channel text not null check (channel in ('web','whatsapp')),
  session_id text not null,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_idx on public.orders (created_at);
create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists ledger_user_idx on public.points_ledger (user_id);
create index if not exists chat_session_idx on public.chat_messages (session_id);
-- WhatsApp message ids: the unique index makes webhook retries (duplicate deliveries) a no-op
alter table public.chat_messages add column if not exists wa_message_id text;
create unique index if not exists chat_wa_msg_idx on public.chat_messages (wa_message_id);
create index if not exists orders_phone_idx on public.orders (customer_phone);

-- ============ HELPERS ============
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('crew','manager'));
$$;

create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'manager');
$$;

create or replace function public.tier_rank(t text) returns int
language sql immutable set search_path = '' as $$
  select case t when 'gold' then 3 when 'silver' then 2 else 1 end;
$$;

-- ============ TRIGGERS ============
-- New auth user -> profile + preferences (reads sign-up metadata)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, birthday, parish)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    nullif(new.raw_user_meta_data->>'birthday', '')::date,
    new.raw_user_meta_data->>'parish'
  ) on conflict (id) do nothing;
  insert into public.preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Points ledger insert -> profile points + tier (Silver 1,500 / Gold 4,000)
create or replace function public.apply_points() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v int;
begin
  select greatest(0, points + new.delta) into v from public.profiles where id = new.user_id;
  update public.profiles
     set points = v,
         tier = case when v >= 4000 then 'gold' when v >= 1500 then 'silver' else 'bronze' end
   where id = new.user_id;
  return new;
end $$;

drop trigger if exists on_points_ledger_insert on public.points_ledger;
create trigger on_points_ledger_insert after insert on public.points_ledger
  for each row execute function public.apply_points();

-- ============ RLS ============
alter table public.stores enable row level security;
alter table public.profiles enable row level security;
alter table public.preferences enable row level security;
alter table public.menu_items enable row level security;
alter table public.deals enable row level security;
alter table public.deal_redemptions enable row level security;
alter table public.points_ledger enable row level security;
alter table public.orders enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "stores read" on public.stores;
create policy "stores read" on public.stores for select using (true);

drop policy if exists "menu read" on public.menu_items;
create policy "menu read" on public.menu_items for select using (true);
drop policy if exists "menu staff update" on public.menu_items;
create policy "menu staff update" on public.menu_items for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists "deals read active" on public.deals;
create policy "deals read active" on public.deals for select using (is_active or public.is_manager());

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select using (id = auth.uid() or public.is_manager());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "prefs own" on public.preferences;
create policy "prefs own" on public.preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "redemptions read" on public.deal_redemptions;
create policy "redemptions read" on public.deal_redemptions for select using (user_id = auth.uid() or public.is_manager());

drop policy if exists "ledger read own" on public.points_ledger;
create policy "ledger read own" on public.points_ledger for select using (user_id = auth.uid());

drop policy if exists "orders read" on public.orders;
create policy "orders read" on public.orders for select using (user_id = auth.uid() or public.is_staff());
drop policy if exists "orders staff update" on public.orders;
create policy "orders staff update" on public.orders for update using (public.is_staff()) with check (public.is_staff());

drop policy if exists "chat manager read" on public.chat_messages;
create policy "chat manager read" on public.chat_messages for select using (public.is_manager());

-- Column-level locks: clients can never write points, tier, role, totals or chat logs.
revoke insert, update, delete on public.profiles, public.menu_items, public.orders,
  public.points_ledger, public.deal_redemptions, public.chat_messages, public.deals, public.stores
  from anon, authenticated;
grant update (full_name, phone, parish, birthday) on public.profiles to authenticated;
grant update (stock, is_available) on public.menu_items to authenticated;
grant update (status) on public.orders to authenticated;

-- ============ FUNCTIONS ============
create or replace function public.get_my_deals() returns setof public.deals
language sql stable security definer set search_path = '' as $$
  select d.* from public.deals d
  join public.profiles p on p.id = auth.uid()
  left join public.preferences pr on pr.user_id = p.id
  where d.is_active
    and d.starts_at <= now() and (d.ends_at is null or d.ends_at > now())
    and public.tier_rank(d.min_tier) <= public.tier_rank(p.tier)
    and (cardinality(d.target_categories) = 0 or d.target_categories && coalesce(pr.favourite_categories, '{}'))
    and (not d.birthday_only or (p.birthday is not null
         and extract(month from p.birthday) = extract(month from (now() at time zone 'America/Jamaica'))))
    and not exists (select 1 from public.deal_redemptions r where r.user_id = p.id and r.deal_id = d.id)
  order by d.ends_at nulls last;
$$;

create or replace function public.redeem_deal(p_deal_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if not exists (select 1 from public.get_my_deals() g where g.id = p_deal_id) then
    raise exception 'This deal is not available to you';
  end if;
  v_code := 'WJ-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
  insert into public.deal_redemptions (user_id, deal_id, code) values (auth.uid(), p_deal_id, v_code);
  return v_code;
end $$;

create or replace function public.daily_spin() returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_today date := (now() at time zone 'America/Jamaica')::date;
  v_pts int;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  update public.profiles set last_spin_date = v_today
   where id = auth.uid() and (last_spin_date is null or last_spin_date < v_today);
  if not found then raise exception 'You already spun today. Come back tomorrow!'; end if;
  -- One of the 8 wheel segments (must match WHEEL in components/rewards/spin-wheel.tsx)
  v_pts := (array[5,10,15,20,25,30,40,50])[1 + floor(random() * 8)::int];
  insert into public.points_ledger (user_id, delta, reason) values (auth.uid(), v_pts, 'Daily spin');
  return v_pts;
end $$;

-- Shared pricing + stock logic for web AND WhatsApp orders. Server-only (not callable by clients).
-- p_items: [{ "slug": "daves-single", "qty": 1, "extras": ["extra-cheese","extra-patty"] }]
create or replace function public.create_order_internal(
  p_user_id uuid, p_channel text, p_name text, p_phone text,
  p_store_id uuid, p_items jsonb, p_pickup_time timestamptz
) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_item jsonb; v_qty int; v_m public.menu_items; v_x public.menu_items; v_slug text;
  v_unit int; v_total int := 0; v_extras jsonb; v_lines jsonb := '[]'; v_order public.orders;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your order is empty';
  end if;
  if not exists (select 1 from public.stores where id = p_store_id) then raise exception 'Unknown store'; end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(20, coalesce((v_item->>'qty')::int, 1)));
    select * into v_m from public.menu_items where slug = v_item->>'slug' for update;
    if not found then raise exception 'Unknown item %', v_item->>'slug'; end if;
    if not v_m.is_available or v_m.stock < v_qty then raise exception 'Sorry, % is sold out', v_m.name; end if;
    update public.menu_items set stock = stock - v_qty, is_available = (stock - v_qty) > 0 where id = v_m.id;
    v_unit := v_m.price_jmd;
    v_extras := '[]';
    for v_slug in select jsonb_array_elements_text(coalesce(v_item->'extras', '[]')) loop
      select * into v_x from public.menu_items where slug = v_slug and category = 'extras' for update;
      if not found then raise exception 'Unknown extra %', v_slug; end if;
      if not v_x.is_available or v_x.stock < v_qty then raise exception 'Sorry, % is sold out', v_x.name; end if;
      update public.menu_items set stock = stock - v_qty, is_available = (stock - v_qty) > 0 where id = v_x.id;
      v_unit := v_unit + v_x.price_jmd;
      v_extras := v_extras || to_jsonb(v_x.name);
    end loop;
    v_total := v_total + v_unit * v_qty;
    v_lines := v_lines || jsonb_build_object('slug', v_m.slug, 'name', v_m.name, 'qty', v_qty,
      'extras', v_extras, 'unit_jmd', v_unit, 'line_jmd', v_unit * v_qty);
  end loop;

  insert into public.orders (user_id, channel, customer_name, customer_phone, store_id, items, total_jmd, pickup_time)
  values (p_user_id, p_channel, p_name, p_phone, p_store_id, v_lines, v_total,
          coalesce(p_pickup_time, now() + interval '15 minutes'))
  returning * into v_order;

  if p_user_id is not null and v_total >= 100 then
    insert into public.points_ledger (user_id, delta, reason)
    values (p_user_id, v_total / 100, 'Order #' || v_order.order_no);
  end if;
  return v_order;
end $$;

revoke execute on function public.create_order_internal(uuid, text, text, text, uuid, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.create_order_internal(uuid, text, text, text, uuid, jsonb, timestamptz) to service_role;

-- Web checkout (signed-in customers)
create or replace function public.place_order(p_store_id uuid, p_items jsonb, p_pickup_time timestamptz)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_p public.profiles; v_order public.orders;
begin
  if auth.uid() is null then raise exception 'Please sign in to order'; end if;
  select * into v_p from public.profiles where id = auth.uid();
  v_order := public.create_order_internal(auth.uid(), 'web', v_p.full_name, v_p.phone,
                                          p_store_id, p_items, p_pickup_time);
  return v_order.id;
end $$;

-- ============ REALTIME ============
do $$ begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders') then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

-- ============ DEMO MODE (Phase 9) ============
-- Snapshot taken by demo.sql; reset_demo() restores it. No policies: only these functions touch it.
create table if not exists public.demo_baseline (
  user_id uuid primary key references public.profiles on delete cascade,
  taken_at timestamptz not null default now(),
  profile jsonb not null,
  prefs jsonb,
  stock jsonb not null
);
alter table public.demo_baseline enable row level security;
revoke all on public.demo_baseline from anon, authenticated;

create or replace function public.reset_demo() returns void
language plpgsql security definer set search_path = '' as $$
declare v_b public.demo_baseline;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_demo) then
    raise exception 'Reset only works for the demo account';
  end if;
  select * into v_b from public.demo_baseline where user_id = auth.uid();
  if not found then raise exception 'Run demo.sql first'; end if;

  delete from public.orders where user_id = auth.uid() and created_at > v_b.taken_at;
  delete from public.deal_redemptions where user_id = auth.uid() and redeemed_at > v_b.taken_at;
  delete from public.points_ledger where user_id = auth.uid() and created_at > v_b.taken_at;
  update public.profiles set
    full_name = v_b.profile->>'full_name', phone = v_b.profile->>'phone', parish = v_b.profile->>'parish',
    points = (v_b.profile->>'points')::int, tier = v_b.profile->>'tier',
    last_spin_date = (v_b.profile->>'last_spin_date')::date
  where id = auth.uid();
  if v_b.prefs is not null then
    update public.preferences set
      favourite_categories = array(select jsonb_array_elements_text(v_b.prefs->'favourite_categories')),
      allergens = array(select jsonb_array_elements_text(v_b.prefs->'allergens')),
      preferred_store_id = (v_b.prefs->>'preferred_store_id')::uuid,
      deal_alerts = (v_b.prefs->>'deal_alerts')::boolean
    where user_id = auth.uid();
  end if;
  update public.menu_items m set stock = (s->>'stock')::int, is_available = (s->>'is_available')::boolean
    from jsonb_array_elements(v_b.stock) s where m.slug = s->>'slug';
end $$;

-- Self-running kitchen: advances ONLY the demo account's own orders
create or replace function public.demo_advance_order(p_order_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_status text; v_next text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_demo) then raise exception 'Demo only'; end if;
  select status into v_status from public.orders where id = p_order_id and user_id = auth.uid() for update;
  if not found then raise exception 'Not a demo order'; end if;
  v_next := case v_status when 'received' then 'grilling' when 'grilling' then 'ready' when 'ready' then 'collected' end;
  if v_next is null then return v_status; end if;
  update public.orders set status = v_next where id = p_order_id;
  return v_next;
end $$;

revoke execute on function public.reset_demo(), public.demo_advance_order(uuid) from public, anon;
grant execute on function public.reset_demo(), public.demo_advance_order(uuid) to authenticated;

-- Demo data generator (Phase 9). Run via demo.sql, or by the server with the secret key.
create or replace function public.seed_demo(p_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := p_email;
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
  if v_uid is null then raise exception 'No user with email %: sign up in the app first', v_email; end if;
  insert into public.profiles (id, full_name) values (v_uid, 'Demo Customer') on conflict (id) do nothing;
  insert into public.preferences (user_id) values (v_uid) on conflict (user_id) do nothing;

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

  return 'Demo ready for ' || v_email || ' (Silver, 3,650 points, manager)';
end $$;

revoke execute on function public.seed_demo(text) from public, anon, authenticated;
grant execute on function public.seed_demo(text) to service_role;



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
