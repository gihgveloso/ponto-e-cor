import { describe, it, expect } from 'vitest';
import { lerRota, hashDaRota } from '../src/rotas';

describe('rotas por hash', () => {
  it('lê a rota de uma linha', () => expect(lerRota('#linha-abc')).toEqual({ tela: 'linha', id: 'abc' }));
  it('hash vazio vai para a cesta', () => expect(lerRota('')).toEqual({ tela: 'cesta' }));
  it('hash desconhecido vai para a cesta', () => expect(lerRota('#xyz')).toEqual({ tela: 'cesta' }));
  it('lê as telas simples', () => {
    for (const t of ['nova-linha', 'nova-foto', 'paletas', 'projetos', 'conta', 'entrada'] as const)
      expect(lerRota('#' + t)).toEqual({ tela: t });
  });
  it('ida e volta', () => expect(lerRota(hashDaRota({ tela: 'linha', id: 'x1' }))).toEqual({ tela: 'linha', id: 'x1' }));
});
