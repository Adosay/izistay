-- ============================================================================
-- IZISTAY — Schéma Supabase PostgreSQL complet (Projet indépendant d'IZIFOOT)
-- À exécuter dans Supabase -> SQL Editor sur ton NOUVEAU projet "izistay"
-- ============================================================================

-- 1. Profils & Plans Hôtes (autorisation & quotas gérés côté serveur)
create table if not exists public.izistay_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company_name text not null default '',
  plan text not null default 'free' check (plan in ('free', 'host', 'conciergerie', 'agence')),
  plan_status text not null default 'active' check (plan_status in ('active', 'canceled', 'past_due')),
  plan_ends_at timestamptz,
  billing_provider text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Logements Airbnb / Courte durée
create table if not exists public.izistay_properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text unique not null,
  name text not null,
  city text not null,
  country text not null default 'France',
  address_hint text not null default '',
  host_name text not null default '',
  host_phone text not null default '',
  brand_name text,
  white_label boolean not null default false,
  currency text not null default 'EUR' check (currency in ('EUR', 'USD', 'XOF')),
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

-- 3. Demandes d'Extras voyageurs (Late check-out, transfert aéroport, ménage...)
create table if not exists public.izistay_extra_orders (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.izistay_properties(id) on delete cascade,
  property_slug text not null,
  property_name text not null,
  extra_id text not null,
  extra_title text not null,
  price numeric(10, 2) not null,
  currency text not null default 'EUR' check (currency in ('EUR', 'USD', 'XOF')),
  guest_name text not null,
  guest_contact text not null,
  preferred_time text not null default '',
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  created_at timestamptz not null default now()
);

-- Index sur toutes les clés étrangères et colonnes filtrées
create index if not exists idx_izistay_properties_owner on public.izistay_properties(owner_id, created_at desc);
create index if not exists idx_izistay_properties_slug on public.izistay_properties(slug);
create index if not exists idx_izistay_orders_property on public.izistay_extra_orders(property_id, created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Sécurité stricte par propriétaire
-- ============================================================================
alter table public.izistay_profiles enable row level security;
alter table public.izistay_properties enable row level security;
alter table public.izistay_extra_orders enable row level security;

-- Profils : l'hôte peut lire uniquement son profil (le plan est modifié côté serveur uniquement)
drop policy if exists "izistay_profiles_select_own" on public.izistay_profiles;
create policy "izistay_profiles_select_own"
  on public.izistay_profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- Logements : accès CRUD strict au propriétaire
drop policy if exists "izistay_properties_select_own" on public.izistay_properties;
create policy "izistay_properties_select_own"
  on public.izistay_properties for select
  to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "izistay_properties_insert_own" on public.izistay_properties;
create policy "izistay_properties_insert_own"
  on public.izistay_properties for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "izistay_properties_update_own" on public.izistay_properties;
create policy "izistay_properties_update_own"
  on public.izistay_properties for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "izistay_properties_delete_own" on public.izistay_properties;
create policy "izistay_properties_delete_own"
  on public.izistay_properties for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- Commandes d'extras : l'hôte lit & met à jour uniquement celles de ses logements
-- (Les créations par voyageurs anonymes passent par l'API serveur sécurisée)
drop policy if exists "izistay_orders_select_own" on public.izistay_extra_orders;
create policy "izistay_orders_select_own"
  on public.izistay_extra_orders for select
  to authenticated
  using (
    exists (
      select 1 from public.izistay_properties p
      where p.id = property_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "izistay_orders_update_own" on public.izistay_extra_orders;
create policy "izistay_orders_update_own"
  on public.izistay_extra_orders for update
  to authenticated
  using (
    exists (
      select 1 from public.izistay_properties p
      where p.id = property_id and p.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.izistay_properties p
      where p.id = property_id and p.owner_id = (select auth.uid())
    )
  );
