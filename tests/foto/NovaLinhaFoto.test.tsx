import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';

const pixels = { data: new Uint8ClampedArray(16), width: 2, height: 2 };
const reduzirFoto = vi.fn().mockResolvedValue({ blob: new Blob(['x'], { type: 'image/jpeg' }), largura: 2, altura: 2, pixels });
const lerRotulo = vi.fn();
const buscarNoCatalogo = vi.fn().mockResolvedValue(null);
const corDominante = vi.fn().mockReturnValue('#6ca24a');
vi.mock('../../src/foto/reduzir', () => ({ reduzirFoto, enviarFoto: vi.fn(), blobParaDataUrl: vi.fn().mockResolvedValue('data:image/jpeg;base64,eA==') }));
vi.mock('../../src/foto/leitura', () => ({ lerRotulo }));
vi.mock('../../src/foto/catalogo', () => ({ buscarNoCatalogo, registrarNoCatalogo: vi.fn() }));
vi.mock('../../src/cor/dominante', () => ({ corDominante, corNoPonto: vi.fn() }));
vi.mock('../../src/cesta/linhas', () => ({ criarLinha: vi.fn() }));
const { NovaLinhaFoto } = await import('../../src/foto/NovaLinhaFoto');

const foto = new File(['x'], 'novelo.jpg', { type: 'image/jpeg' });
const caixa = { x: 0.1, y: 0.1, w: 0.5, h: 0.5 };

async function fotografar() {
  render(<NovaLinhaFoto usuarioId="u1" />);
  await userEvent.upload(screen.getByLabelText(T.foto.tirar), foto);
}

beforeEach(() => {
  vi.clearAllMocks();
  buscarNoCatalogo.mockResolvedValue(null);
  localStorage.setItem('ponto-e-cor:aviso-ia', 'aceito');
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:x'), revokeObjectURL: vi.fn() }));
});

describe('NovaLinhaFoto', () => {
  it('antes do primeiro envio mostra o aviso da IA', async () => {
    localStorage.removeItem('ponto-e-cor:aviso-ia');
    lerRotulo.mockResolvedValue({ ok: true, itens: [] });
    await fotografar();
    expect(screen.getByText(T.foto.avisoIa)).toBeInTheDocument();
    expect(lerRotulo).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: T.foto.avisoEntendi }));
    expect(lerRotulo).toHaveBeenCalled();
    expect(localStorage.getItem('ponto-e-cor:aviso-ia')).toBe('aceito');
  });

  it('cor sai dos pixels dentro da caixa do novelo', async () => {
    lerRotulo.mockResolvedValue({ ok: true, itens: [{ marca: 'Círculo', nomeCor: 'Folha', codigo: '8001', fibra: null, metragemM: null, caixaNovelo: caixa }] });
    await fotografar();
    expect(await screen.findByText(T.foto.origemFoto)).toBeInTheDocument();
    expect(corDominante).toHaveBeenCalledWith(pixels, caixa);
  });

  it('cor sai do catálogo quando marca e código já existem', async () => {
    buscarNoCatalogo.mockResolvedValue({ cor_hex: '#123456', nome_cor: 'Azul' });
    lerRotulo.mockResolvedValue({ ok: true, itens: [{ marca: 'Círculo', nomeCor: null, codigo: '8001', fibra: null, metragemM: null, caixaNovelo: caixa }] });
    await fotografar();
    expect(await screen.findByText(T.foto.origemCatalogo)).toBeInTheDocument();
    expect(buscarNoCatalogo).toHaveBeenCalledWith('Círculo', '8001');
    expect(screen.getByLabelText(T.linha.nome)).toHaveValue('Azul');
  });

  it('foto só do rótulo abre a conferência sem cor', async () => {
    lerRotulo.mockResolvedValue({ ok: true, itens: [{ marca: 'Círculo', nomeCor: 'Folha', codigo: null, fibra: null, metragemM: null, caixaNovelo: null }] });
    await fotografar();
    expect(await screen.findByText(T.foto.toqueParaCor)).toBeInTheDocument();
    expect(corDominante).not.toHaveBeenCalled();
  });

  it('limite atingido abre o cadastro manual com a foto e o aviso', async () => {
    lerRotulo.mockResolvedValue({ ok: false, motivo: 'limite-conta' });
    await fotografar();
    expect(await screen.findByText(T.foto.limiteConta)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: T.linha.nova })).toBeInTheDocument();
    expect(screen.getByAltText(T.linha.fotoAnexada)).toBeInTheDocument();
  });

  it('falha de leitura abre o cadastro manual com a foto', async () => {
    lerRotulo.mockResolvedValue({ ok: false, motivo: 'falha-leitura' });
    await fotografar();
    expect(await screen.findByText(T.foto.falhou)).toBeInTheDocument();
    expect(screen.getByAltText(T.linha.fotoAnexada)).toBeInTheDocument();
  });
});
