export const QUANTIDADE_MAXIMA = 9999;

/** Lê a quantidade de novelos digitada ("1,5", "2", "0.25"). Devolve null se não servir. */
export function lerQuantidade(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  const n = Math.round(Number(t) * 100) / 100;
  return n >= 0 && n <= QUANTIDADE_MAXIMA ? n : null;
}

export function formatarNumero(n: number): string {
  return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export function formatarQuantidade(n: number): string {
  return `${formatarNumero(n)} ${n > 1 ? 'novelos' : 'novelo'}`;
}
