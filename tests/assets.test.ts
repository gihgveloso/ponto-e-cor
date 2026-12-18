import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { LISTA_ASSETS } from '../scripts/lista-assets.mjs';

function tamanhoPng(caminho: string) {
  const b = readFileSync(caminho);
  return { largura: b.readUInt32BE(16), altura: b.readUInt32BE(20) };
}

describe('assets do PRD', () => {
  it('a lista tem os 21 assets', () => expect(LISTA_ASSETS).toHaveLength(21));
  for (const a of LISTA_ASSETS) {
    it(`${a.arquivo} existe com ${a.tamanho}px`, () => {
      const c = `public/assets/${a.arquivo}`;
      expect(existsSync(c)).toBe(true);
      expect(tamanhoPng(c)).toEqual({ largura: a.tamanho, altura: a.tamanho });
      if (a.dobro) {
        const c2 = c.replace('.png', '-2x.png');
        expect(tamanhoPng(c2)).toEqual({ largura: a.tamanho * 2, altura: a.tamanho * 2 });
      }
    });
  }
});
