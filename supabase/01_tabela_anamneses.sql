-- Cole no Supabase: SQL Editor > New query > Run
-- Guarda uma cópia de cada ficha enviada (backup caso algum e-mail se perca).

create table if not exists public.anamneses (
  id          uuid primary key default gen_random_uuid(),
  criado_em   timestamptz not null default now(),
  nome        text not null,
  email       text,
  respostas   jsonb not null,
  email_enviado boolean not null default false
);

-- Segurança: ninguém de fora lê ou grava direto na tabela.
-- Só a Edge Function (que usa a chave de serviço) consegue gravar.
alter table public.anamneses enable row level security;
revoke all on public.anamneses from anon, authenticated;
