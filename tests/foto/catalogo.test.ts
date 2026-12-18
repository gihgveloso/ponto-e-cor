import { describe, it, expect, vi } from 'vitest';

const maybeSingle = vi.fn();
const insert = vi.fn().mockResolvedValue({ error: null });
const upsert = vi.fn().mockResolvedValue({ error: null });
const eq = vi.fn(() => ({ maybeSingle }));
const select = vi.fn(() => ({ eq }));
vi.mock('../../src/supabase', () => ({ supabase: { from: vi.fn(() => ({ select, insert, upsert })) } }));
const { normalizarChave, buscarNoCatalogo, registrarNoCatalogo } = await import('../../src/foto/catalogo');

describe('chave do catálogo', () => {
  it('ignora acento, caixa e zeros à esquerda', () => expect(normalizarChave('Círculo', '08001')).toBe(normalizarChave('CIRCULO', '8001')));
  it('ignora espaços e pontuação', () => expect(normalizarChave(' Pingouin ', 'A-12.3')).toBe(normalizarChave('pingouin', 'a123')));
  it('marcas diferentes dão chaves diferentes', () => expect(normalizarChave('Círculo', '8001')).not.toBe(normalizarChave('Pingouin', '8001')));
  it('código só de zeros não some', () => expect(normalizarChave('x', '000')).toBe('x|0'));
});

describe('consulta e registro', () => {
  it('busca pela chave normalizada', async () => {
    maybeSingle.mockResolvedValue({ data: { cor_hex: '#6ca24a', nome_cor: 'Folha' }, error: null });
    expect(await buscarNoCatalogo('Círculo', '08001')).toEqual({ cor_hex: '#6ca24a', nome_cor: 'Folha' });
    expect(eq).toHaveBeenCalledWith('chave', 'circulo|8001');
  });

  it('sem marca ou código não consulta', async () => {
    eq.mockClear();
    expect(await buscarNoCatalogo('', '8001')).toBeNull();
    expect(eq).not.toHaveBeenCalled();
  });

  it('registra ignorando conflito (a primeira cor confirmada fica)', async () => {
    await registrarNoCatalogo({ marca: 'Círculo', codigo: '8001', nome_cor: 'Folha', cor_hex: '#6CA24A' });
    expect(upsert).toHaveBeenCalledWith(
      { chave: 'circulo|8001', marca: 'Círculo', codigo: '8001', nome_cor: 'Folha', cor_hex: '#6ca24a' },
      { onConflict: 'chave', ignoreDuplicates: true },
    );
  });
});
