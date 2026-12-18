import { supabase } from '../supabase';

/** Chave do catálogo: marca e código sem acento, sem caixa, sem pontuação e sem zeros à esquerda. */
export function normalizarChave(marca: string, codigo: string): string {
  const limpa = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cod = limpa(codigo).replace(/^0+(?=.)/, '');
  return `${limpa(marca)}|${cod}`;
}

const podeUsar = (marca?: string | null, codigo?: string | null) =>
  !!marca && !!codigo && normalizarChave(marca, codigo).split('|').every((p) => p.length > 0);

export async function buscarNoCatalogo(marca?: string | null, codigo?: string | null): Promise<{ cor_hex: string; nome_cor: string | null } | null> {
  if (!podeUsar(marca, codigo)) return null;
  const { data, error } = await supabase.from('catalogo_cores').select('cor_hex, nome_cor').eq('chave', normalizarChave(marca!, codigo!)).maybeSingle();
  if (error) return null;
  return data ?? null;
}

/** Registra a cor confirmada. Se alguém já registrou esse código, a primeira cor continua valendo. */
export async function registrarNoCatalogo(e: { marca: string; codigo: string; nome_cor: string | null; cor_hex: string }): Promise<void> {
  if (!podeUsar(e.marca, e.codigo)) return;
  await supabase.from('catalogo_cores').upsert(
    { chave: normalizarChave(e.marca, e.codigo), marca: e.marca.trim(), codigo: e.codigo.trim(), nome_cor: e.nome_cor, cor_hex: e.cor_hex.toLowerCase() },
    { onConflict: 'chave', ignoreDuplicates: true },
  );
}
