// Gera placeholders simples para os assets do PRD, com o mesmo nome e tamanho dos finais.
// Os novelos (A01 e A02) saem em cinza claro com sombreado, para o app já conseguir pintá-los.
// Uso: node scripts/gerar-placeholders.mjs [--forcar]   (sem --forcar, não sobrescreve arquivos existentes)
import { PNG } from 'pngjs';
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { LISTA_ASSETS } from './lista-assets.mjs';

const forcar = process.argv.includes('--forcar');
const CORES = [[199, 221, 174], [247, 183, 196], [244, 197, 66], [242, 140, 56], [108, 162, 74]];
const MARROM = [74, 52, 38];

// Fonte 5x7 só com os caracteres dos IDs.
const FONTE = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  a: ['00000', '00000', '01110', '00001', '01111', '10001', '01111'],
  b: ['10000', '10000', '10110', '11001', '10001', '10001', '11110'],
  c: ['00000', '00000', '01110', '10000', '10000', '10001', '01110'],
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
};

function tela(n, fundo = [0, 0, 0, 0]) {
  const png = new PNG({ width: n, height: n });
  for (let i = 0; i < n * n; i++) png.data.set(fundo, i * 4);
  return png;
}

function pinta(png, x, y, [r, g, b, a = 255]) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) return;
  const i = (y * png.width + x) * 4;
  const al = a / 255, base = png.data[i + 3] / 255;
  const fa = al + base * (1 - al);
  if (fa === 0) return;
  png.data[i] = (r * al + png.data[i] * base * (1 - al)) / fa;
  png.data[i + 1] = (g * al + png.data[i + 1] * base * (1 - al)) / fa;
  png.data[i + 2] = (b * al + png.data[i + 2] * base * (1 - al)) / fa;
  png.data[i + 3] = fa * 255;
}

// Preenche os pixels em que f(x, y) devolve uma cor, com 4x4 subamostras para suavizar as bordas.
function desenha(png, f) {
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      let soma = [0, 0, 0], cob = 0;
      for (let sy = 0; sy < 4; sy++)
        for (let sx = 0; sx < 4; sx++) {
          const c = f(x + (sx + 0.5) / 4, y + (sy + 0.5) / 4);
          if (c) { soma = soma.map((v, k) => v + c[k]); cob++; }
        }
      if (cob) pinta(png, x, y, [...soma.map((v) => v / cob), (255 * cob) / 16]);
    }
}

function novelo(png, escala) {
  const n = png.width, cx = n / 2, cy = n * 0.52, r = n * 0.38 * escala, borda = Math.max(2, n / 128);
  desenha(png, (x, y) => {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    // rabinho da linha
    const ty = cy + r * 0.75 + Math.sin((x - cx) / (n * 0.06)) * n * 0.02;
    if (x > cx && x < cx + r * 1.25 && Math.abs(y - ty) < borda * 1.6 && d > r - borda) return MARROM;
    if (d > r) return null;
    if (d > r - borda) return MARROM;
    const luz = 1 - Math.hypot(dx + r * 0.35, dy + r * 0.35) / (r * 2);
    const fios = Math.abs(Math.sin((dx * 0.8 + dy * 0.6) / (r * 0.09))) < 0.18 || Math.abs(Math.sin((dx * -0.5 + dy) / (r * 0.11))) < 0.14;
    const v = Math.round(200 + 55 * luz - (fios ? 40 : 0));
    return [v, v - 2, v - 6];
  });
}

function texto(png, s, cor) {
  const n = png.width, px = Math.max(2, Math.floor(n / (s.length * 6 + 4) / 2));
  const largura = s.length * 6 * px, x0 = Math.floor((n - largura) / 2), y0 = Math.floor(n / 2 - 3.5 * px);
  [...s].forEach((ch, k) => {
    (FONTE[ch] ?? []).forEach((linha, ly) =>
      [...linha].forEach((bit, lx) => {
        if (bit !== '1') return;
        for (let yy = 0; yy < px; yy++) for (let xx = 0; xx < px; xx++) pinta(png, x0 + (k * 6 + lx) * px + xx, y0 + ly * px + yy, cor);
      }),
    );
  });
}

function generico(png, indice) {
  const n = png.width, cx = n / 2, r = n * 0.4, borda = Math.max(2, n / 128), cor = CORES[indice % CORES.length];
  desenha(png, (x, y) => {
    const d = Math.hypot(x - cx, y - cx);
    const ondas = r * (1 + 0.06 * Math.sin(Math.atan2(y - cx, x - cx) * 5));
    if (d > ondas) return null;
    return d > ondas - borda ? MARROM : cor;
  });
}

function iconeApp(png) {
  novelo(png, 0.9);
  const n = png.width;
  desenha(png, (x, y) => {
    const dx = x - n * 0.62, dy = y - n * 0.3, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
    const raio = n * 0.08 * (0.75 + 0.25 * Math.abs(Math.cos(a * 2.5)));
    if (d < n * 0.03) return [242, 140, 56];
    return d < raio ? [244, 197, 66] : null;
  });
}

function gera(a, tamanho, indice) {
  const png = tela(tamanho, a.fundo);
  if (a.tipo === 'novelo') novelo(png, 1);
  else if (a.tipo === 'novelo-metade') novelo(png, 0.7);
  else if (a.tipo === 'icone-app') iconeApp(png);
  else { generico(png, indice); texto(png, a.id, MARROM); }
  return PNG.sync.write(png);
}

mkdirSync('public/assets', { recursive: true });
LISTA_ASSETS.forEach((a, i) => {
  const saidas = [[`public/assets/${a.arquivo}`, a.tamanho]];
  if (a.dobro) saidas.push([`public/assets/${a.arquivo.replace('.png', '-2x.png')}`, a.tamanho * 2]);
  for (const [caminho, t] of saidas) {
    if (existsSync(caminho) && !forcar) continue;
    writeFileSync(caminho, gera(a, t, i));
    console.log('gerado', caminho);
  }
});
