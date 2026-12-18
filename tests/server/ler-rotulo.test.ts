// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tratarLeitura } from '../../server/ler-rotulo';

const env = {
  SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'srv', GEMINI_API_KEY: 'chave-secreta',
  LIMITE_DIARIO_CONTA: '20', LIMITE_DIARIO_APP: '300',
};
const JPEG = 'data:image/jpeg;base64,' + Buffer.from('foto').toString('base64');

let rpc: ReturnType<typeof vi.fn>;
let usuario: { id: string } | null;
const cliente = () => ({
  auth: { getUser: vi.fn(async () => ({ data: { user: usuario }, error: usuario ? null : { message: 'x' } })) },
  rpc,
}) as never;

function respostaGemini(texto: string, status = 200) {
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: texto }] } }] }), { status });
}
let fetchFalso: ReturnType<typeof vi.fn>;
const pedido = (corpo: unknown, token: string | null = 'tok', extra: Record<string, string> = {}) =>
  new Request('http://app/api/ler-rotulo', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...extra },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  });
const ler = (p: Request) => tratarLeitura(p, env, { criarCliente: cliente, fetch: fetchFalso as never });

beforeEach(() => {
  usuario = { id: 'u1' };
  rpc = vi.fn().mockResolvedValue({ data: 'ok', error: null });
  fetchFalso = vi.fn().mockResolvedValue(respostaGemini('{"novelos":[{"marca":"Círculo","codigo":"8001","box_2d":[100,200,500,600]}]}'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('POST /api/ler-rotulo', () => {
  it('sem login responde 401', async () => {
    expect((await ler(pedido({ imagem: JPEG }, null))).status).toBe(401);
    usuario = null;
    expect((await ler(pedido({ imagem: JPEG }))).status).toBe(401);
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('imagem acima de 2 MB responde 413', async () => {
    const grande = 'data:image/jpeg;base64,' + 'A'.repeat(2_100_000);
    expect((await ler(pedido({ imagem: grande }))).status).toBe(413);
  });

  it('o que não é JPEG responde 415', async () => {
    expect((await ler(pedido({ imagem: 'data:image/png;base64,AAAA' }))).status).toBe(415);
    expect((await ler(pedido({ imagem: 'oi' }))).status).toBe(415);
    expect((await ler(pedido('não é json'))).status).toBe(415);
  });

  it('confere os limites com os valores das variáveis', async () => {
    await ler(pedido({ imagem: JPEG }));
    expect(rpc).toHaveBeenCalledWith('consumir_leitura', { p_user: 'u1', limite_conta: 20, limite_app: 300, quantas: 1 });
  });

  it('limite da conta responde 429 com o motivo e não chama o Gemini', async () => {
    rpc.mockResolvedValue({ data: 'limite-conta', error: null });
    const r = await ler(pedido({ imagem: JPEG }));
    expect(r.status).toBe(429);
    expect(await r.json()).toEqual({ motivo: 'limite-conta' });
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('teto do app responde 429 limite-app', async () => {
    rpc.mockResolvedValue({ data: 'limite-app', error: null });
    expect(await (await ler(pedido({ imagem: JPEG }))).json()).toEqual({ motivo: 'limite-app' });
  });

  it('manda a chave no cabeçalho, nunca na URL, e a imagem sem o prefixo', async () => {
    const r = await ler(pedido({ imagem: JPEG }));
    expect(r.status).toBe(200);
    const [url, init] = fetchFalso.mock.calls[0];
    expect(String(url)).not.toContain('chave-secreta');
    expect(init.headers['x-goog-api-key']).toBe('chave-secreta');
    const corpo = JSON.parse(init.body);
    expect(corpo.contents[0].parts).toContainEqual({ inline_data: { mime_type: 'image/jpeg', data: Buffer.from('foto').toString('base64') } });
    expect(JSON.stringify(corpo)).not.toMatch(/cor_hex|hex color/i);
  });

  it('devolve os itens lidos', async () => {
    const r = await ler(pedido({ imagem: JPEG }));
    expect(await r.json()).toEqual({ itens: [{ marca: 'Círculo', nomeCor: null, codigo: '8001', fibra: null, metragemM: null, caixaNovelo: { x: 0.2, y: 0.1, w: 0.4, h: 0.4 } }] });
  });

  it('tenta de novo uma vez com JSON quebrado e depois responde 502', async () => {
    fetchFalso.mockResolvedValue(respostaGemini('{quebrado'));
    const r = await ler(pedido({ imagem: JPEG }));
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ motivo: 'falha-leitura' });
    expect(fetchFalso).toHaveBeenCalledTimes(2);
  });

  it('erro do Gemini responde 502 e o registro não tem a imagem nem a chave', async () => {
    fetchFalso.mockResolvedValue(new Response('erro', { status: 500 }));
    const r = await ler(pedido({ imagem: JPEG }));
    expect(r.status).toBe(502);
    const registros = JSON.stringify((console.error as ReturnType<typeof vi.fn>).mock.calls);
    expect(registros).not.toContain(Buffer.from('foto').toString('base64'));
    expect(registros).not.toContain('chave-secreta');
  });

  it('só aceita POST', async () => {
    expect((await ler(new Request('http://app/api/ler-rotulo'))).status).toBe(405);
  });

  it('variável de limite inválida volta ao padrão em vez de desligar o limite', async () => {
    await tratarLeitura(pedido({ imagem: JPEG }), { ...env, LIMITE_DIARIO_CONTA: 'vinte', LIMITE_DIARIO_APP: '' }, { criarCliente: cliente, fetch: fetchFalso as never });
    expect(rpc).toHaveBeenCalledWith('consumir_leitura', { p_user: 'u1', limite_conta: 20, limite_app: 300, quantas: 1 });
  });

  it('sem chave do Gemini não gasta o limite de ninguém', async () => {
    const r = await tratarLeitura(pedido({ imagem: JPEG }), { ...env, GEMINI_API_KEY: '' }, { criarCliente: cliente, fetch: fetchFalso as never });
    expect(r.status).toBe(500);
    expect(rpc).not.toHaveBeenCalled();
  });
});
