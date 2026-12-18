import { converter, formatHex, clampChroma } from 'culori';

export type Oklch = { l: number; c: number; h: number };
export type Oklab = { l: number; a: number; b: number };

const paraOklch = converter('oklch');
const paraOklab = converter('oklab');

export function hexParaOklch(hex: string): Oklch {
  const o = paraOklch(hex);
  if (!o) throw new Error(`cor inválida: ${hex}`);
  return { l: o.l, c: o.c ?? 0, h: o.h ?? 0 };
}

export function hexParaOklab(hex: string): Oklab {
  const o = paraOklab(hex);
  if (!o) throw new Error(`cor inválida: ${hex}`);
  return { l: o.l, a: o.a, b: o.b };
}

/** Converte para hex, trazendo para a gama sRGB pela croma quando a cor não cabe. */
export function oklchParaHex({ l, c, h }: Oklch): string {
  const dentro = clampChroma({ mode: 'oklch', l: Math.min(1, Math.max(0, l)), c: Math.max(0, c), h }, 'oklch');
  return formatHex(dentro) ?? '#000000';
}

export function oklabParaHex({ l, a, b }: Oklab): string {
  return oklchParaHex(hexParaOklch(formatHex({ mode: 'oklab', l, a, b }) ?? '#000000'));
}

/** Distância perceptual (ΔE em OKLab). */
export function distancia(x: Oklab, y: Oklab): number {
  return Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b);
}

export const hexValido = (s: string) => /^#[0-9a-f]{6}$/i.test(s.trim());
