import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';
import type { Linha } from '../../src/cesta/linhas';

const LINHA: Linha = {
  id: '1', nome: 'Mel', marca: 'Círculo', codigo: '8001', cor_hex: '#f4c542', quantidade: 2, favorita: false,
  fibra: null, espessura: null, metragem_m: null, foto_path: null, origem: 'manual', cor_l: null, cor_c: null, cor_h: null, criada_em: '',
};
const buscarLinha = vi.fn();
const atualizarLinha = vi.fn(async (_id: string, d: Partial<Linha>) => ({ ...LINHA, ...d }));
const excluirLinha = vi.fn().mockResolvedValue(undefined);
vi.mock('../../src/cesta/linhas', () => ({ buscarLinha, atualizarLinha, excluirLinha, urlDaFoto: vi.fn() }));
const { DetalheLinha } = await import('../../src/cesta/DetalheLinha');

beforeEach(() => { vi.clearAllMocks(); buscarLinha.mockResolvedValue(LINHA); });

describe('DetalheLinha', () => {
  it('+ e − mudam a quantidade em meio novelo', async () => {
    render(<DetalheLinha id="1" />);
    await screen.findByText('Mel');
    await userEvent.click(screen.getByRole('button', { name: T.quantidade.mais }));
    expect(atualizarLinha).toHaveBeenLastCalledWith('1', { quantidade: 2.5 });
    await userEvent.click(screen.getByRole('button', { name: T.quantidade.menos }));
    expect(atualizarLinha).toHaveBeenLastCalledWith('1', { quantidade: 2 });
  });

  it('− não passa de zero', async () => {
    buscarLinha.mockResolvedValue({ ...LINHA, quantidade: 0.25 });
    render(<DetalheLinha id="1" />);
    await screen.findByText('Mel');
    await userEvent.click(screen.getByRole('button', { name: T.quantidade.menos }));
    expect(atualizarLinha).toHaveBeenLastCalledWith('1', { quantidade: 0 });
  });

  it('aceita a quantidade digitada', async () => {
    render(<DetalheLinha id="1" />);
    await screen.findByText('Mel');
    const campo = screen.getByLabelText(T.quantidade.rotulo);
    await userEvent.clear(campo);
    await userEvent.type(campo, '3,5');
    await userEvent.tab();
    expect(atualizarLinha).toHaveBeenLastCalledWith('1', { quantidade: 3.5 });
  });

  it('excluir pede confirmação antes', async () => {
    render(<DetalheLinha id="1" />);
    await screen.findByText('Mel');
    await userEvent.click(screen.getByRole('button', { name: T.linha.excluir }));
    expect(excluirLinha).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: T.linha.excluirSim }));
    expect(excluirLinha).toHaveBeenCalledWith(LINHA);
  });

  it('marca como favorita', async () => {
    render(<DetalheLinha id="1" />);
    await screen.findByText('Mel');
    await userEvent.click(screen.getByRole('button', { name: T.linha.favoritar }));
    expect(atualizarLinha).toHaveBeenLastCalledWith('1', { favorita: true });
  });
});
