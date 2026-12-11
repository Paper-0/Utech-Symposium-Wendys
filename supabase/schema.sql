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
