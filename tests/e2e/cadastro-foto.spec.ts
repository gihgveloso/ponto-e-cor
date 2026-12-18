import { test, expect, type Page } from '@playwright/test';
import { PNG } from 'pngjs';

// Supabase e a função de leitura são simulados: o teste cobre o fluxo do app, não os serviços.
const USUARIO = { id: '00000000-0000-0000-0000-00000000000a', email: 'ana@exemplo.com', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-12-18T00:00:00Z' };

function fotoVerde(): Buffer {
  const png = new PNG({ width: 200, height: 300 });
  for (let y = 0; y < 300; y++)
    for (let x = 0; x < 200; x++) {
      const dentro = Math.hypot(x - 100, y - 150) < 60;
      png.data.set(dentro ? [108, 162, 74, 255] : [232, 220, 192, 255], (y * 200 + x) * 4);
    }
  return PNG.sync.write(png);
}

async function simular(page: Page) {
  const linhas: Record<string, unknown>[] = [];
  await page.addInitScript((u) => {
    const agora = Math.floor(Date.now() / 1000);
    localStorage.setItem('sb-teste-auth-token', JSON.stringify({
      access_token: 'token-teste', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: agora + 3600, user: u,
    }));
    localStorage.setItem('ponto-e-cor:aviso-ia', 'aceito');
  }, USUARIO);
  await page.route('https://teste.supabase.co/rest/v1/linhas**', async (rota) => {
    const r = rota.request();
    if (r.method() === 'POST') {
      const nova = { id: `l${linhas.length + 1}`, criada_em: new Date().toISOString(), user_id: USUARIO.id, ...r.postDataJSON() };
      linhas.unshift(nova);
      return rota.fulfill({ status: 201, json: nova });
    }
    return rota.fulfill({ json: linhas });
  });
  await page.route('https://teste.supabase.co/rest/v1/catalogo_cores**', (rota) =>
    rota.fulfill({ status: rota.request().method() === 'POST' ? 201 : 200, json: [] }));
  await page.route('https://teste.supabase.co/storage/v1/**', (rota) => rota.fulfill({ json: { Key: 'fotos/x.jpg', Id: '1' } }));
  await page.route('**/api/ler-rotulo', (rota) =>
    rota.fulfill({ json: { itens: [{ marca: 'Círculo', nomeCor: 'Verde Folha', codigo: '8001', fibra: '100% algodão', metragemM: 150, caixaNovelo: { x: 0.25, y: 0.25, w: 0.5, h: 0.5 } }] } }));
  return linhas;
}

test('foto, leitura, conferência, ajuste e novelo na cesta na cor ajustada', async ({ page }) => {
  const linhas = await simular(page);
  await page.goto('/');
  await expect(page.getByText('Sua cesta ainda está vazia')).toBeVisible();

  await page.getByRole('button', { name: 'Fotografar novelo' }).click();
  await page.getByLabel('Tirar foto').setInputFiles({ name: 'novelo.png', mimeType: 'image/png', buffer: fotoVerde() });

  await expect(page.getByRole('heading', { name: 'Confira a linha' })).toBeVisible();
  await expect(page.getByText('Cor calculada da foto')).toBeVisible();
  await expect(page.getByLabel('Nome da cor')).toHaveValue('Verde Folha');
  // Foto em retrato: a moldura tem exatamente o tamanho da imagem desenhada, sem sobra dos lados.
  const moldura = await page.locator('.foto-toque').boundingBox();
  const imagem = await page.locator('.foto-toque img').boundingBox();
  expect(Math.abs(moldura!.width - imagem!.width)).toBeLessThan(4);
  const antes = await page.locator('.cor-conferida .novelo-cor').evaluate((e) => getComputedStyle(e).backgroundColor);

  const brilho = page.getByLabel('Brilho');
  await brilho.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight');
  const depois = await page.locator('.cor-conferida .novelo-cor').evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(depois).not.toBe(antes);
  expect(linhas).toHaveLength(0);

  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByTestId('linha-nome')).toHaveText(['Verde Folha']);
  expect(linhas).toHaveLength(1);
  const salvo = linhas[0] as { cor_hex: string; origem: string };
  expect(salvo.origem).toBe('foto');
  const naCesta = await page.locator('.lista-linhas .novelo-cor').first().evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(naCesta).toBe(depois);
  const [r, g, b] = depois.match(/\d+/g)!.map(Number);
  expect(salvo.cor_hex).toBe('#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join(''));
  await page.screenshot({ path: 'test-results/cesta-depois.png' });
});
