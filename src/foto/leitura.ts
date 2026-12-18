import { supabase } from '../supabase';
import type { Caixa } from '../cor/dominante';

export type ItemLido = {
  marca: string | null;
  nomeCor: string | null;
  codigo: string | null;
  fibra: string | null;
  metragemM: number | null;
  caixaNovelo: Caixa | null;
};

export type ResultadoLeitura =
  | { ok: true; itens: ItemLido[] }
  | { ok: false; motivo: 'limite-conta' | 'limite-app' | 'falha-leitura' };

/** Chama a função do servidor que lê o rótulo. Nunca lança: qualquer falha vira 'falha-leitura'. */
export async function lerRotulo(imagem: string): Promise<ResultadoLeitura> {
  try {
    const { data } = await supabase.auth.getSession();
    const r = await fetch('/api/ler-rotulo', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token ?? ''}` },
      body: JSON.stringify({ imagem }),
    });
    if (r.status === 429) {
      const { motivo } = (await r.json()) as { motivo?: string };
      return { ok: false, motivo: motivo === 'limite-app' ? 'limite-app' : 'limite-conta' };
    }
    if (!r.ok) return { ok: false, motivo: 'falha-leitura' };
    return { ok: true, itens: ((await r.json()) as { itens: ItemLido[] }).itens ?? [] };
  } catch {
    return { ok: false, motivo: 'falha-leitura' };
  }
}
