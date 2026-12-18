import { describe, it, expect } from 'vitest';
import { aplicarAjuste } from '../../src/cor/ajuste';
import { hexParaOklch } from '../../src/cor/oklab';

describe('ajuste de tom e brilho', () => {
  it('sem ajuste devolve a mesma cor', () => expect(aplicarAjuste('#6ca24a', { tom: 0, brilho: 0 })).toBe('#6ca24a'));
  it('brilho sobe a luminosidade', () => {
    expect(hexParaOklch(aplicarAjuste('#6ca24a', { tom: 0, brilho: 0.1 })).l).toBeCloseTo(hexParaOklch('#6ca24a').l + 0.1, 1);
  });
  it('tom gira o matiz', () => {
    const h = hexParaOklch(aplicarAjuste('#6ca24a', { tom: 20, brilho: 0 })).h;
    expect(h).toBeGreaterThan(hexParaOklch('#6ca24a').h + 10);
  });
  it('fica dentro da gama mesmo nos extremos', () => expect(aplicarAjuste('#ffffff', { tom: 30, brilho: 0.2 })).toMatch(/^#[0-9a-f]{6}$/));
});
