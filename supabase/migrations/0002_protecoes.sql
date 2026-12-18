-- Ponto e Cor, fase 1: proteções extras do catálogo compartilhado, do bucket de fotos e permissões explícitas.

-- Permissões explícitas (não dependem da opção "expor tabelas novas" do projeto).
grant select, insert, update, delete on public.linhas to authenticated;
grant select, insert on public.catalogo_cores to authenticated;
grant select on public.uso_leitura to authenticated;

-- Catálogo: textos com tamanho limitado.
alter table public.catalogo_cores
  add constraint catalogo_marca_tamanho check (char_length(marca) between 1 and 80),
  add constraint catalogo_codigo_tamanho check (char_length(codigo) between 1 and 40),
  add constraint catalogo_nome_tamanho check (nome_cor is null or char_length(nome_cor) <= 80);

-- Mesma normalização do app (src/foto/catalogo.ts): sem acento, minúsculas, só letras e números.
create or replace function public.normalizar_texto(t text) returns text
language sql immutable as $$
  select regexp_replace(
    translate(lower(t), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'),
    '[^a-z0-9]', '', 'g')
$$;

-- A chave é sempre calculada aqui, e cada conta registra no máximo 50 cores por dia.
create or replace function public.preparar_catalogo() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.chave := normalizar_texto(new.marca) || '|' || regexp_replace(normalizar_texto(new.codigo), '^0+(?=.)', '');
  new.criada_em := now();
  if (select count(*) from catalogo_cores where criada_por = new.criada_por and criada_em > now() - interval '1 day') >= 50 then
    raise exception 'limite diário de registros no catálogo';
  end if;
  return new;
end;
$$;
create trigger catalogo_preparar before insert on public.catalogo_cores
  for each row execute function public.preparar_catalogo();

-- Fotos: só JPEG, até 5 MB.
update storage.buckets set file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'] where id = 'fotos';
