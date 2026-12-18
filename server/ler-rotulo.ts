import { clienteServidor, usuarioDoPedido, type CriarCliente, type Env } from './auth.js';
import { lerComGemini } from './gemini.js';
import { json } from './resposta.js';

export const TAMANHO_MAXIMO = 2 * 1024 * 1024; // da data URL inteira
const PREFIXO = 'data:image/jpeg;base64,';

/** Lê um limite inteiro e positivo; qualquer outro valor volta ao padrão (nunca desliga o limite). */
export function limite(valor: string | undefined, padrao: number): number {
  const n = Number(valor);
  return valor && Number.isInteger(n) && n > 0 ? n : padrao;
}

type Dependencias = { criarCliente?: CriarCliente; fetch?: typeof fetch };

/** POST /api/ler-rotulo { imagem: dataURL JPEG } -> { itens: ItemLido[] } */
export async function tratarLeitura(pedido: Request, env: Env, deps: Dependencias = {}): Promise<Response> {
  if (pedido.method !== 'POST') return json(405, { motivo: 'metodo' });
  if (Number(pedido.headers.get('content-length') ?? 0) > TAMANHO_MAXIMO + 1024) return json(413, { motivo: 'tamanho' });

  const cliente = clienteServidor(env, deps.criarCliente);
  const usuario = await usuarioDoPedido(pedido, cliente);
  if (!usuario) return json(401, { motivo: 'login' });

  const bruto = await pedido.text();
  if (bruto.length > TAMANHO_MAXIMO + 1024) return json(413, { motivo: 'tamanho' });
  let imagem: unknown;
  try { imagem = (JSON.parse(bruto) as { imagem?: unknown }).imagem; } catch { return json(415, { motivo: 'formato' }); }
  if (typeof imagem !== 'string' || !imagem.startsWith(PREFIXO)) return json(415, { motivo: 'formato' });
  if (imagem.length > TAMANHO_MAXIMO) return json(413, { motivo: 'tamanho' });
  const base64 = imagem.slice(PREFIXO.length);
  if (!/^[A-Za-z0-9+/]+=*$/.test(base64)) return json(415, { motivo: 'formato' });

  if (!env.GEMINI_API_KEY) {
    console.error('[ler-rotulo] GEMINI_API_KEY não configurada');
    return json(500, { motivo: 'configuracao' });
  }
  const { data: situacao, error } = await cliente.rpc('consumir_leitura', {
    p_user: usuario.id,
    limite_conta: limite(env.LIMITE_DIARIO_CONTA, 20),
    limite_app: limite(env.LIMITE_DIARIO_APP, 300),
    quantas: 1,
  });
  if (error) {
    console.error('[ler-rotulo] falha ao conferir o limite', error.code);
    return json(500, { motivo: 'limite' });
  }
  if (situacao !== 'ok') return json(429, { motivo: situacao });

  const modelo = (env.GEMINI_MODEL || 'gemini-3.5-flash-lite').replace(/[^a-z0-9.\-]/gi, '');
  const itens = await lerComGemini(base64, env.GEMINI_API_KEY, modelo, deps.fetch);
  if (!itens) {
    console.error('[ler-rotulo] leitura falhou para a conta', usuario.id);
    return json(502, { motivo: 'falha-leitura' });
  }
  return json(200, { itens });
}
