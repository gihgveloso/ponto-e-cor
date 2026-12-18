-- Ponto e Cor, fase 1: linhas da cesta, catálogo de cores compartilhado, limites de leitura e fotos.

-- Linhas da cesta: cada uma pertence a uma conta.
create table public.linhas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 120),
  marca text check (char_length(marca) <= 80),
  codigo text check (char_length(codigo) <= 40),
  cor_hex text not null check (cor_hex ~ '^#[0-9a-f]{6}$'),
  cor_l real,
  cor_c real,
  cor_h real,
  fibra text check (char_length(fibra) <= 80),
  espessura text check (char_length(espessura) <= 40),
  metragem_m numeric(7, 1) check (metragem_m >= 0),
  quantidade numeric(6, 2) not null default 1 check (quantidade >= 0 and quantidade <= 9999),
  favorita boolean not null default false,
  foto_path text,
  origem text not null default 'manual' check (origem in ('manual', 'foto', 'foto-multipla')),
  criada_em timestamptz not null default now()
);
create index linhas_user_id_idx on public.linhas (user_id);

alter table public.linhas enable row level security;
create policy "linhas: ver as próprias" on public.linhas for select to authenticated using (user_id = auth.uid());
create policy "linhas: criar as próprias" on public.linhas for insert to authenticated with check (user_id = auth.uid());
create policy "linhas: alterar as próprias" on public.linhas for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "linhas: excluir as próprias" on public.linhas for delete to authenticated using (user_id = auth.uid());

-- Catálogo compartilhado: marca + código -> primeira cor confirmada por alguém.
create table public.catalogo_cores (
  chave text primary key check (char_length(chave) between 3 and 130),
  marca text not null,
  codigo text not null,
  nome_cor text,
  cor_hex text not null check (cor_hex ~ '^#[0-9a-f]{6}$'),
  criada_por uuid default auth.uid() references auth.users (id) on delete set null,
  criada_em timestamptz not null default now()
);

alter table public.catalogo_cores enable row level security;
create policy "catálogo: todos com conta leem" on public.catalogo_cores for select to authenticated using (true);
create policy "catálogo: cada um registra em seu nome" on public.catalogo_cores for insert to authenticated with check (criada_por = auth.uid());
-- Sem políticas de update e delete: uma entrada nunca é alterada pelo app.

-- Contagem de leituras por IA: por conta e por dia, e o total do app por dia.
create table public.uso_leitura (
  user_id uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  contagem int not null default 0,
  primary key (user_id, dia)
);
alter table public.uso_leitura enable row level security;
-- A pessoa só consegue ver o próprio uso. Quem conta é a função abaixo, chamada pelo servidor.
create policy "uso: ver o próprio" on public.uso_leitura for select to authenticated using (user_id = auth.uid());

create table public.uso_leitura_app (
  dia date primary key,
  contagem int not null default 0
);
alter table public.uso_leitura_app enable row level security;
revoke all on public.uso_leitura_app from anon, authenticated;

-- Confere os limites e, se couber, conta uma leitura. Devolve 'ok', 'limite-conta' ou 'limite-app'.
create or replace function public.consumir_leitura(p_user uuid, limite_conta int, limite_app int, quantas int default 1)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  da_conta int;
  do_app int;
begin
  insert into uso_leitura (user_id, dia) values (p_user, hoje) on conflict do nothing;
  insert into uso_leitura_app (dia) values (hoje) on conflict do nothing;
  select contagem into da_conta from uso_leitura where user_id = p_user and dia = hoje for update;
  select contagem into do_app from uso_leitura_app where dia = hoje for update;
  if da_conta + quantas > limite_conta then return 'limite-conta'; end if;
  if do_app + quantas > limite_app then return 'limite-app'; end if;
  update uso_leitura set contagem = contagem + quantas where user_id = p_user and dia = hoje;
  update uso_leitura_app set contagem = contagem + quantas where dia = hoje;
  return 'ok';
end;
$$;
revoke execute on function public.consumir_leitura(uuid, int, int, int) from public, anon, authenticated;
grant execute on function public.consumir_leitura(uuid, int, int, int) to service_role;

-- Fotos: bucket privado, cada conta só mexe na própria pasta ({user_id}/...).
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false) on conflict (id) do nothing;
create policy "fotos: ver as próprias" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: enviar as próprias" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: trocar as próprias" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: apagar as próprias" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
