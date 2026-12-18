import { oklabParaHex, type Oklab } from './oklab';

/** Pixels RGBA, no mesmo formato de ImageData. */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
/** Retângulo em frações da imagem (0 a 1). */
export type Caixa = { x: number; y: number; w: number; h: number };

const AMOSTRAS = 4096;
const K = 4;
const ITERACOES = 10;

const linear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** sRGB (0-255) para OKLab, pelas fórmulas de Björn Ottosson. */
export function rgbParaOklab(r: number, g: number, b: number): Oklab {
  const R = linear(r), G = linear(g), B = linear(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function amostrar(img: Pixels, x0: number, y0: number, x1: number, y1: number): Oklab[] {
  const area = Math.max(1, (x1 - x0) * (y1 - y0));
  const passo = Math.max(1, Math.sqrt(area / AMOSTRAS));
  const pontos: Oklab[] = [];
  for (let y = y0; y < y1; y += passo)
    for (let x = x0; x < x1; x += passo) {
      const i = (Math.floor(y) * img.width + Math.floor(x)) * 4;
      if (img.data[i + 3] < 128) continue;
      pontos.push(rgbParaOklab(img.data[i], img.data[i + 1], img.data[i + 2]));
    }
  return pontos;
}

const d2 = (p: Oklab, q: Oklab) => (p.l - q.l) ** 2 + (p.a - q.a) ** 2 + (p.b - q.b) ** 2;

/**
 * Cor dominante do novelo: usa o miolo (80% central) da caixa, descarta quase-branco e quase-preto
 * (brilho e sombra), agrupa os pixels em 4 cores com k-means em OKLab e devolve o maior grupo.
 * As sementes são escolhidas sempre do mesmo jeito, então a mesma foto dá sempre a mesma cor.
 */
export function corDominante(img: Pixels, caixa: Caixa = { x: 0, y: 0, w: 1, h: 1 }): string {
  const mx = caixa.w * 0.1, my = caixa.h * 0.1;
  const x0 = Math.max(0, (caixa.x + mx) * img.width), x1 = Math.min(img.width, (caixa.x + caixa.w - mx) * img.width);
  const y0 = Math.max(0, (caixa.y + my) * img.height), y1 = Math.min(img.height, (caixa.y + caixa.h - my) * img.height);
  const todos = amostrar(img, x0, y0, x1, y1);
  const uteis = todos.filter((p) => p.l <= 0.95 && p.l >= 0.08);
  const pontos = uteis.length >= 10 ? uteis : todos;
  if (!pontos.length) return '#c7ddae';

  // Sementes: o primeiro ponto e, depois, sempre o mais distante dos já escolhidos.
  const centros: Oklab[] = [pontos[0]];
  while (centros.length < Math.min(K, pontos.length)) {
    let melhor = pontos[0], maior = -1;
    for (const p of pontos) {
      const d = Math.min(...centros.map((c) => d2(p, c)));
      if (d > maior) { maior = d; melhor = p; }
    }
    centros.push(melhor);
  }

  let grupos = new Array<number>(pontos.length).fill(0);
  for (let it = 0; it < ITERACOES; it++) {
    grupos = pontos.map((p) => {
      let g = 0;
      for (let k = 1; k < centros.length; k++) if (d2(p, centros[k]) < d2(p, centros[g])) g = k;
      return g;
    });
    for (let k = 0; k < centros.length; k++) {
      const membros = pontos.filter((_, i) => grupos[i] === k);
      if (!membros.length) continue;
      centros[k] = {
        l: membros.reduce((s, p) => s + p.l, 0) / membros.length,
        a: membros.reduce((s, p) => s + p.a, 0) / membros.length,
        b: membros.reduce((s, p) => s + p.b, 0) / membros.length,
      };
    }
  }
  const tamanhos = centros.map((_, k) => grupos.filter((g) => g === k).length);
  return oklabParaHex(centros[tamanhos.indexOf(Math.max(...tamanhos))]);
}

/** Média em OKLab num raio em volta do ponto tocado (x e y em frações da imagem). */
export function corNoPonto(img: Pixels, x: number, y: number, raio = 12): string {
  const cx = x * img.width, cy = y * img.height;
  const pontos: Oklab[] = [];
  for (let yy = Math.max(0, Math.floor(cy - raio)); yy < Math.min(img.height, cy + raio); yy++)
    for (let xx = Math.max(0, Math.floor(cx - raio)); xx < Math.min(img.width, cx + raio); xx++) {
      if (Math.hypot(xx - cx, yy - cy) > raio) continue;
      const i = (yy * img.width + xx) * 4;
      pontos.push(rgbParaOklab(img.data[i], img.data[i + 1], img.data[i + 2]));
    }
  if (!pontos.length) return '#c7ddae';
  const n = pontos.length;
  return oklabParaHex({ l: pontos.reduce((s, p) => s + p.l, 0) / n, a: pontos.reduce((s, p) => s + p.a, 0) / n, b: pontos.reduce((s, p) => s + p.b, 0) / n });
}
