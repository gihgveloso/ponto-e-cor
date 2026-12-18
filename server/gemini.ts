// Chamada ao Gemini para ler rótulos de linha. A chave só existe aqui, no servidor.

export type Caixa = { x: number; y: number; w: number; h: number };
export type ItemLido = {
  marca: string | null;
  nomeCor: string | null;
  codigo: string | null;
  fibra: string | null;
  metragemM: number | null;
  caixaNovelo: Caixa | null;
};

export const MAX_ITENS = 10;

// O prompt pede só textos do rótulo e onde está o novelo. Nunca pede a cor: a cor sai dos pixels, no aparelho.
export const PROMPT = `You read yarn labels for a crochet app.
The photo shows one or more balls or skeins of yarn, a label, or both.
Return ONLY JSON in this shape:
{"novelos":[{"marca":string|null,"nome_cor":string|null,"codigo":string|null,"fibra":string|null,"metragem_m":number|null,"box_2d":[ymin,xmin,ymax,xmax]|null}]}
Rules:
- One entry per yarn ball or skein visible. If only a label is visible, return one entry with box_2d null.
- marca: the brand name printed on the label. nome_cor: the color name printed on the label. codigo: the color/shade code printed on the label (digits and letters only as printed, not the barcode or lot number).
- fibra: fiber composition as printed (e.g. "100% algodão"). metragem_m: length per ball in meters as a number.
- box_2d: bounding box of the yarn ball itself (the wound yarn, not the label, not the background), normalized 0-1000.
- Use null for anything you cannot read clearly. Never guess or invent text that is not printed.
- Keep the label's original language and spelling.`;

const texto = (v: unknown): string | null => {
  if (typeof v === 'number' && Number.isFinite(v)) v = String(v);
  if (typeof v !== 'string') return null;
  const t = v.trim().slice(0, 80);
  return t === '' ? null : t;
};

function metragem(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 && v < 100000 ? v : null;
  if (typeof v !== 'string') return null;
  const m = v.replace(/\./g, '').replace(',', '.').match(/\d+(\.\d+)?/);
  const n = m ? Number(m[0]) : NaN;
  return Number.isFinite(n) && n > 0 && n < 100000 ? n : null;
}

function caixa(v: unknown): Caixa | null {
  if (!Array.isArray(v) || v.length !== 4 || !v.every((n) => typeof n === 'number' && n >= 0 && n <= 1000)) return null;
  const [ymin, xmin, ymax, xmax] = v as number[];
  if (xmax <= xmin || ymax <= ymin) return null;
  return { x: xmin / 1000, y: ymin / 1000, w: (xmax - xmin) / 1000, h: (ymax - ymin) / 1000 };
}

/** Mantém só os campos esperados, com tamanhos limitados. */
export function limparResposta(bruto: unknown): ItemLido[] {
  const lista = (bruto as { novelos?: unknown })?.novelos;
  if (!Array.isArray(lista)) return [];
  return lista.slice(0, MAX_ITENS).map((n) => {
    const o = (n ?? {}) as Record<string, unknown>;
    return {
      marca: texto(o.marca),
      nomeCor: texto(o.nome_cor),
      codigo: texto(o.codigo),
      fibra: texto(o.fibra),
      metragemM: metragem(o.metragem_m),
      caixaNovelo: caixa(o.box_2d),
    };
  });
}

/** Lê o JSON do modelo, tolerando cercas de código e texto antes ou depois do objeto. */
export function extrairJson(saida: string): unknown {
  const s = saida.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(s); } catch { /* tenta recortar abaixo */ }
  const i = s.indexOf('{'), j = s.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; }
}

/** Envia a imagem ao Gemini. Tenta de novo uma vez se vier JSON quebrado. Devolve null em caso de falha. */
export async function lerComGemini(base64: string, chave: string, modelo: string, buscar: typeof fetch = fetch): Promise<ItemLido[] | null> {
  const prazo = Date.now() + 25_000;
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    const resta = prazo - Date.now();
    if (resta < 3_000) break;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), resta);
    try {
      const r = await buscar(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: PROMPT }, { inline_data: { mime_type: 'image/jpeg', data: base64 } }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0, maxOutputTokens: 2048 },
        }),
      });
      if (!r.ok) {
        console.error('[ler-rotulo] Gemini respondeu', r.status); // só o status, nunca a chave nem a imagem
        if ([400, 403, 429].includes(r.status)) break;
        continue;
      }
      const dados = (await r.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
      const saida = dados.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? '').join('') ?? '';
      const json = extrairJson(saida);
      if (!json) {
        console.error('[ler-rotulo] JSON inválido, tentativa', tentativa);
        continue;
      }
      return limparResposta(json);
    } catch (e) {
      console.error('[ler-rotulo] falha', (e as Error).name, 'tentativa', tentativa);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}
