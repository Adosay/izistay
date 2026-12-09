-- IZISTAY — Schéma Supabase PostgreSQL (prêt pour la mise en production)

create table if not exists public.izistay_properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  slug text unique not null,
  name text not null,
  city text not null,
  country text not null default 'France',
  address_hint text not null default '',
  host_name text not null default '',
  host_phone text not null default '',
  brand_name text,
  white_label boolean not null default false,
  currency text not null default 'EUR',
  welcome_message text not null default '',
  wifi_name text not null default '',
  wifi_password text not null default '',
  check_in_time text not null default '15h00',
  check_out_time text not null default '11h00',
  access_instructions text not null default '',
  check_out_instructions text not null default '',
  appliances_guide text not null default '',
  parking_info text not null default '',
  house_rules jsonb not null default '[]'::jsonb,
  local_tips jsonb not null default '[]'::jsonb,
  extras jsonb not null default '[]'::jsonb,
  views_count integer not null default 0,
  chats_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.izistay_extra_orders (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.izistay_properties(id) on delete cascade,
  extra_id text not null,
  extra_title text not null,
  price numeric(10, 2) not null,
  currency text not null default 'EUR',
  guest_name text not null,
  guest_contact text not null,
  preferred_time text not null default '',
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists idx_izistay_properties_slug on public.izistay_properties(slug);
create index if not exists idx_izistay_orders_property on public.izistay_extra_orders(property_id, created_at desc);
