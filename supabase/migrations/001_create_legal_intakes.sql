create extension if not exists pgcrypto;

create table if not exists public.legal_intakes (
  id uuid primary key default gen_random_uuid(),
  law_area text not null,
  case_description text not null,
  contact_name text not null,
  contact_email text not null,
  contact_phone text not null,
  contact_preference text not null,
  status text not null default 'novo',
  email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint legal_intakes_law_area_check check (
    law_area in (
      'trabalhista',
      'familia',
      'civel',
      'consumidor',
      'criminal',
      'previdenciario',
      'empresarial',
      'imobiliario',
      'outro'
    )
  ),
  constraint legal_intakes_contact_preference_check check (
    contact_preference in ('whatsapp', 'email', 'telefone')
  ),
  constraint legal_intakes_status_check check (
    status in ('novo', 'em_analise', 'respondido', 'arquivado')
  )
);

create index if not exists legal_intakes_created_at_idx
  on public.legal_intakes (created_at desc);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists legal_intakes_set_updated_at on public.legal_intakes;

create trigger legal_intakes_set_updated_at
before update on public.legal_intakes
for each row
execute function public.set_updated_at();

alter table public.legal_intakes enable row level security;
