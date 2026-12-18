import { describe, it, expect } from 'vitest';
import { corDominante, corNoPonto, type Pixels } from '../../src/cor/dominante';
import { hexParaOklab, distancia } from '../../src/cor/oklab';

function imagem(w: number, h: number, cor: (x: number, y: number) => [number, number, number]): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set([...cor(x, y), 255], (y * w + x) * 4);
  return { data, width: w, height: h };
}
const perto = (hex: string, alvo: string) => distancia(hexParaOklab(hex), hexParaOklab(alvo));
const VERDE: [number, number, number] = [0x6c, 0xa2, 0x4a];

describe('cor dominante', () => {
  it('imagem toda verde', () => expect(perto(corDominante(imagem(100, 100, () => VERDE)), '#6ca24a')).toBeLessThan(0.02));

  it('70% verde e 30% branco dá verde', () => {
    const img = imagem(100, 100, (x) => (x < 70 ? VERDE : [255, 255, 255]));
    expect(perto(corDominante(img), '#6ca24a')).toBeLessThan(0.02);
  });

  it('ignora o fundo quando o novelo ocupa menos da metade, se a caixa for dada', () => {
    const img = imagem(100, 100, (x, y) => (x >= 30 && x < 60 && y >= 30 && y < 60 ? [200, 40, 40] : [230, 220, 200]));
    expect(perto(corDominante(img, { x: 0.3, y: 0.3, w: 0.3, h: 0.3 }), '#c82828')).toBeLessThan(0.03);
  });

  it('caixa na metade vermelha de uma imagem vermelha e azul', () => {
    const img = imagem(100, 100, (x) => (x < 50 ? [220, 30, 30] : [30, 30, 220]));
    expect(perto(corDominante(img, { x: 0, y: 0, w: 0.5, h: 1 }), '#dc1e1e')).toBeLessThan(0.03);
  });

  it('sempre o mesmo resultado para a mesma imagem', () => {
    const img = imagem(80, 80, (x, y) => ((x * 7 + y * 3) % 5 < 3 ? VERDE : [240, 200, 60]));
    expect(corDominante(img)).toBe(corDominante(img));
  });

  it('não quebra numa imagem toda branca', () => expect(corDominante(imagem(20, 20, () => [255, 255, 255]))).toMatch(/^#[0-9a-f]{6}$/));
});

describe('cor no ponto tocado', () => {
  it('média em volta do toque', () => {
    const img = imagem(100, 100, (x, y) => (Math.hypot(x - 50, y - 50) < 20 ? [242, 140, 56] : [0, 0, 255]));
    expect(perto(corNoPonto(img, 0.5, 0.5), '#f28c38')).toBeLessThan(0.02);
  });
});
