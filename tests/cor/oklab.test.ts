import { describe, it, expect } from 'vitest';
import { hexParaOklch, oklchParaHex } from '../../src/cor/oklab';
import { familiaDaCor } from '../../src/cor/familias';

describe('conversões OKLCH', () => {
  it('ida e volta preserva o hex', () => {
    for (const h of ['#6ca24a', '#f4c542', '#2f5da8', '#000000', '#ffffff']) expect(oklchParaHex(hexParaOklch(h))).toBe(h);
  });
  it('corta cores fora da gama sRGB', () => expect(oklchParaHex({ l: 0.7, c: 0.4, h: 140 })).toMatch(/^#[0-9a-f]{6}$/));
});

describe('famílias de cor', () => {
  const casos: [string, string][] = [
    ['#6CA24A', 'verde'], ['#F4C542', 'amarelo'], ['#F7B7C4', 'rosa'], ['#D98FA6', 'rosa'], ['#8B5A2B', 'marrom'],
    ['#E8DCC0', 'neutro'], ['#FFFFFF', 'neutro'], ['#333333', 'neutro'], ['#2F5DA8', 'azul'], ['#C0392B', 'vermelho'],
    ['#E67E22', 'laranja'], ['#8E44AD', 'roxo'],
  ];
  for (const [hex, fam] of casos) it(`${hex} é ${fam}`, () => expect(familiaDaCor(hex)).toBe(fam));
});
