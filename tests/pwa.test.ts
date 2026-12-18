// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { manifesto } from '../vite.config';

describe('PWA', () => {
  it('manifesto em português, com as cores do tema', () => {
    expect(manifesto.name).toBe('Ponto e Cor');
    expect(manifesto.lang).toBe('pt-BR');
    expect(manifesto.theme_color).toBe('#6CA24A');
    expect(manifesto.background_color).toBe('#FFF7E6');
    expect(manifesto.display).toBe('standalone');
  });
  it('os ícones existem com o tamanho declarado', () => {
    for (const i of manifesto.icons) {
      const b = readFileSync(`public/${i.src}`);
      const [l] = i.sizes.split('x').map(Number);
      expect(b.readUInt32BE(16)).toBe(l);
    }
    expect(existsSync('public/apple-touch-icon.png')).toBe(true);
  });
});
