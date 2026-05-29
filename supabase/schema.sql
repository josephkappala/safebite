create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  default_address text,
  dietary_preferences text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chefs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  avatar_url text,
  rating numeric(2,1) not null default 4.8,
  orders_count integer not null default 0,
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0
);

create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  chef_id uuid not null references public.chefs(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null,
  image_url text not null,
  price numeric(10,2) not null check (price >= 0),
  rating numeric(2,1) not null default 4.8,
  prep_minutes integer not null default 25,
  spice_level text not null default 'medium',
  spice_levels text[] not null default '{"mild","medium","hot"}',
  calories integer,
  tags text[] not null default '{}',
  ingredients text[] not null default '{}',
  allergens text[] not null default '{}',
  possible_allergens text[] not null default '{}',
  dietary_tags text[] not null default '{}',
  removable_ingredients text[] not null default '{}',
  health_notes text[] not null default '{}',
  ingredient_data_status text not null default 'partial',
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.dishes add column if not exists spice_levels text[] not null default '{"mild","medium","hot"}';
alter table public.dishes add column if not exists allergens text[] not null default '{}';
alter table public.dishes add column if not exists possible_allergens text[] not null default '{}';
alter table public.dishes add column if not exists dietary_tags text[] not null default '{}';
alter table public.dishes add column if not exists removable_ingredients text[] not null default '{}';
alter table public.dishes add column if not exists health_notes text[] not null default '{}';
alter table public.dishes add column if not exists ingredient_data_status text not null default 'partial';

create table if not exists public.allergies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  severity_hint text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_allergies (
  user_id uuid not null references auth.users(id) on delete cascade,
  allergy_id uuid not null references public.allergies(id) on delete cascade,
  severity text not null default 'avoid',
  notes text,
  created_at timestamptz not null default now(),
  primary key (user_id, allergy_id)
);

create table if not exists public.dietary_preferences (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.user_dietary_preferences (
  user_id uuid not null references auth.users(id) on delete cascade,
  dietary_preference_id uuid not null references public.dietary_preferences(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, dietary_preference_id)
);

create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  allergen_id uuid references public.allergies(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_item_ingredients (
  dish_id uuid not null references public.dishes(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  is_removable boolean not null default true,
  is_base boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (dish_id, ingredient_id)
);

create table if not exists public.menu_item_variants (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes(id) on delete cascade,
  name text not null,
  description text,
  price_delta numeric(10,2) not null default 0,
  dietary_tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.menu_item_addons (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes(id) on delete cascade,
  name text not null,
  price numeric(10,2) not null default 0,
  allergens text[] not null default '{}',
  dietary_tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create type public.order_status as enum ('placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled');

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status public.order_status not null default 'placed',
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  delivery_fee numeric(10,2) not null default 39,
  total numeric(10,2) not null check (total >= 0),
  notes text,
  estimated_delivery_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  dish_id uuid references public.dishes(id) on delete set null,
  dish_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  selected_ingredients text[] not null default '{}',
  removed_ingredients text[] not null default '{}',
  selected_addons jsonb not null default '[]',
  variant_name text,
  spice_level text,
  safety_status text,
  safety_summary text,
  matched_allergens text[] not null default '{}',
  matched_avoid_ingredients text[] not null default '{}',
  special_instructions text,
  allergy_notes text,
  created_at timestamptz not null default now()
);

alter table public.order_items add column if not exists selected_ingredients text[] not null default '{}';
alter table public.order_items add column if not exists removed_ingredients text[] not null default '{}';
alter table public.order_items add column if not exists selected_addons jsonb not null default '[]';
alter table public.order_items add column if not exists variant_name text;
alter table public.order_items add column if not exists spice_level text;
alter table public.order_items add column if not exists safety_status text;
alter table public.order_items add column if not exists safety_summary text;
alter table public.order_items add column if not exists matched_allergens text[] not null default '{}';
alter table public.order_items add column if not exists matched_avoid_ingredients text[] not null default '{}';
alter table public.order_items add column if not exists special_instructions text;
alter table public.order_items add column if not exists allergy_notes text;

create table if not exists public.cart_item_customizations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  selected_ingredients text[] not null default '{}',
  removed_ingredients text[] not null default '{}',
  selected_addons jsonb not null default '[]',
  variant_name text,
  spice_level text,
  kitchen_note text,
  allergy_note text,
  created_at timestamptz not null default now()
);

create table if not exists public.safety_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  dish_id uuid references public.dishes(id) on delete set null,
  cart_item_customization_id uuid references public.cart_item_customizations(id) on delete cascade,
  status text not null,
  summary text not null,
  matched_allergens text[] not null default '{}',
  matched_avoid_ingredients text[] not null default '{}',
  warnings text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, dish_id)
);

alter table public.profiles enable row level security;
alter table public.chefs enable row level security;
alter table public.categories enable row level security;
alter table public.dishes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.favorites enable row level security;
alter table public.allergies enable row level security;
alter table public.user_allergies enable row level security;
alter table public.dietary_preferences enable row level security;
alter table public.user_dietary_preferences enable row level security;
alter table public.ingredients enable row level security;
alter table public.menu_item_ingredients enable row level security;
alter table public.menu_item_variants enable row level security;
alter table public.menu_item_addons enable row level security;
alter table public.cart_item_customizations enable row level security;
alter table public.safety_checks enable row level security;

create policy "Public chefs are readable" on public.chefs for select using (true);
create policy "Public categories are readable" on public.categories for select using (true);
create policy "Available dishes are readable" on public.dishes for select using (is_available = true);
create policy "Public allergies are readable" on public.allergies for select using (true);
create policy "Public dietary preferences are readable" on public.dietary_preferences for select using (true);
create policy "Public ingredients are readable" on public.ingredients for select using (true);
create policy "Public menu item ingredients are readable" on public.menu_item_ingredients for select using (true);
create policy "Public menu item variants are readable" on public.menu_item_variants for select using (true);
create policy "Public menu item addons are readable" on public.menu_item_addons for select using (true);

create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users create own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);

create policy "Users create items for own orders" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );

create policy "Users read own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );

create policy "Users manage own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own allergies" on public.user_allergies
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own dietary preferences" on public.user_dietary_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own cart customizations" on public.cart_item_customizations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own safety checks" on public.safety_checks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
