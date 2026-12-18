import { hexParaOklch } from './oklab';

export type Familia = 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul' | 'roxo' | 'rosa' | 'marrom' | 'neutro';
export const FAMILIAS: Familia[] = ['vermelho', 'rosa', 'laranja', 'amarelo', 'verde', 'azul', 'roxo', 'marrom', 'neutro'];

/** Família de uma cor, por faixas de matiz em OKLCH, com regras para neutros, marrons e rosas. */
export function familiaDaCor(hex: string): Familia {
  const { l, c, h } = hexParaOklch(hex);
  if (c < 0.04) return 'neutro';
  if (l < 0.55 && h >= 20 && h < 90 && c < 0.13) return 'marrom';
  if (h < 40 || h >= 345) return l > 0.68 ? 'rosa' : 'vermelho';
  if (h < 75) return 'laranja';
  if (h < 115) return 'amarelo';
  if (h < 190) return 'verde';
  if (h < 270) return 'azul';
  if (h < 320) return 'roxo';
  return 'rosa';
}
