-- ============================================================================
-- IZISTAY — Migration 003 : Rubriques personnalisées ajoutées par le concierge
-- ============================================================================

alter table public.izistay_properties
  add column if not exists custom_sections jsonb not null default '[]'::jsonb;
