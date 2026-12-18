// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { limparResposta, extrairJson } from '../../server/gemini';

describe('limpeza da resposta do Gemini', () => {
  it('converte a caixa de 0-1000 para frações', () => {
    const [i] = limparResposta({ novelos: [{ marca: 'Círculo', box_2d: [100, 200, 500, 600] }] });
    expect(i.caixaNovelo).toEqual({ x: 0.2, y: 0.1, w: 0.4, h: 0.4 });
  });

  it('caixa inválida vira null', () => {
    for (const box of [[1, 2, 3], [500, 500, 100, 100], [0, 0, 2000, 10], 'x'])
      expect(limparResposta({ novelos: [{ box_2d: box }] })[0].caixaNovelo).toBeNull();
  });

  it('só os campos esperados, com texto cortado em 80 caracteres', () => {
    const [i] = limparResposta({ novelos: [{ marca: 'a'.repeat(200), nome_cor: ' Verde ', codigo: 8001, cor_hex: '#ff0000', extra: 1 }] });
    expect(Object.keys(i).sort()).toEqual(['caixaNovelo', 'codigo', 'fibra', 'marca', 'metragemM', 'nomeCor']);
    expect(i.marca).toHaveLength(80);
    expect(i.nomeCor).toBe('Verde');
    expect(i.codigo).toBe('8001');
  });

  it('campos vazios ou ausentes viram null', () => {
    const [i] = limparResposta({ novelos: [{ marca: '', fibra: null }] });
    expect(i).toEqual({ marca: null, nomeCor: null, codigo: null, fibra: null, metragemM: null, caixaNovelo: null });
  });

  it('lê a metragem de número ou texto', () => {
    expect(limparResposta({ novelos: [{ metragem_m: 200 }] })[0].metragemM).toBe(200);
    expect(limparResposta({ novelos: [{ metragem_m: '1.000 m' }] })[0].metragemM).toBe(1000);
    expect(limparResposta({ novelos: [{ metragem_m: 'muita' }] })[0].metragemM).toBeNull();
  });

  it('resposta sem lista vira lista vazia, e no máximo 10 itens', () => {
    expect(limparResposta({})).toEqual([]);
    expect(limparResposta({ novelos: Array(15).fill({}) })).toHaveLength(10);
  });

  it('aceita JSON dentro de cerca de código', () => {
    expect(extrairJson('```json\n{"novelos":[]}\n```')).toEqual({ novelos: [] });
    expect(extrairJson('aqui: {"a":1} fim')).toEqual({ a: 1 });
    expect(extrairJson('nada')).toBeNull();
  });
});
