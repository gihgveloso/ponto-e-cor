import { supabase } from '../supabase';
import { hexParaOklch } from '../cor/oklab';

export type Linha = {
  id: string;
  nome: string;
  marca: string | null;
  codigo: string | null;
  cor_hex: string;
  cor_l: number | null;
  cor_c: number | null;
  cor_h: number | null;
  fibra: string | null;
  espessura: string | null;
  metragem_m: number | null;
  quantidade: number;
  favorita: boolean;
  foto_path: string | null;
  origem: 'manual' | 'foto' | 'foto-multipla';
  criada_em: string;
};

export type NovaLinha = Omit<Linha, 'id' | 'criada_em' | 'cor_l' | 'cor_c' | 'cor_h'>;

/** Guarda a cor também em OKLCH, para as paletas não recalcularem. */
function comCorPerceptual<T extends { cor_hex?: string }>(d: T) {
  if (!d.cor_hex) return d;
  const cor_hex = d.cor_hex.toLowerCase();
  const { l, c, h } = hexParaOklch(cor_hex);
  return { ...d, cor_hex, cor_l: l, cor_c: c, cor_h: h };
}

const normaliza = (l: Linha): Linha => ({ ...l, quantidade: Number(l.quantidade), metragem_m: l.metragem_m == null ? null : Number(l.metragem_m) });

export async function listarLinhas(): Promise<Linha[]> {
  const { data, error } = await supabase.from('linhas').select('*').order('criada_em', { ascending: false });
  if (error) throw error;
  return (data as Linha[]).map(normaliza);
}

export async function buscarLinha(id: string): Promise<Linha | null> {
  const { data, error } = await supabase.from('linhas').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? normaliza(data as Linha) : null;
}

export async function criarLinha(d: NovaLinha): Promise<Linha> {
  const { data, error } = await supabase.from('linhas').insert(comCorPerceptual(d)).select().single();
  if (error) throw error;
  return normaliza(data as Linha);
}

export async function atualizarLinha(id: string, d: Partial<NovaLinha>): Promise<Linha> {
  const { data, error } = await supabase.from('linhas').update(comCorPerceptual(d)).eq('id', id).select().single();
  if (error) throw error;
  return normaliza(data as Linha);
}

export async function excluirLinha(linha: Linha): Promise<void> {
  if (linha.foto_path) await supabase.storage.from('fotos').remove([linha.foto_path]);
  const { error } = await supabase.from('linhas').delete().eq('id', linha.id);
  if (error) throw error;
}

export async function urlDaFoto(caminho: string): Promise<string | null> {
  const { data } = await supabase.storage.from('fotos').createSignedUrl(caminho, 3600);
  return data?.signedUrl ?? null;
}
