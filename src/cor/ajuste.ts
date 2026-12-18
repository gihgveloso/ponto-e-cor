import { hexParaOklch, oklchParaHex } from './oklab';

export type Ajuste = { tom: number; brilho: number }; // tom em graus (±30), brilho em L do OKLCH (±0,2)
export const SEM_AJUSTE: Ajuste = { tom: 0, brilho: 0 };
export const LIMITE_TOM = 30;
export const LIMITE_BRILHO = 0.2;

export function aplicarAjuste(hex: string, { tom, brilho }: Ajuste): string {
  if (tom === 0 && brilho === 0) return hex.toLowerCase();
  const { l, c, h } = hexParaOklch(hex);
  return oklchParaHex({ l: Math.min(1, Math.max(0, l + brilho)), c, h: (((h + tom) % 360) + 360) % 360 });
}
