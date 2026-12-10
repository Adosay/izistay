-- ============================================================================
-- IZISTAY — Migration 002 : Historique des paiements (Chariow / Carte / Mobile Money)
-- ============================================================================

create table if not exists public.izistay_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('host', 'conciergerie', 'agence')),
  amount numeric(10, 2) not null,
  currency text not null default 'EUR',
  provider text not null,
  external_ref text unique not null,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_izistay_payments_user on public.izistay_payments(user_id, created_at desc);

alter table public.izistay_payments enable row level security;

drop policy if exists "izistay_payments_select_own" on public.izistay_payments;
create policy "izistay_payments_select_own"
  on public.izistay_payments for select
  to authenticated
  using ((select auth.uid()) = user_id);
