import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';

const criarLinha = vi.fn(async (d: object) => ({ id: 'n1', ...d }));
vi.mock('../../src/cesta/linhas', () => ({ criarLinha }));
const { FormLinha } = await import('../../src/cesta/FormLinha');

describe('FormLinha', () => {
  it('cria a linha com os campos e a cor escolhida', async () => {
    const aoSalvar = vi.fn();
    render(<FormLinha aoSalvar={aoSalvar} aoCancelar={() => {}} />);
    await userEvent.type(screen.getByLabelText(T.linha.nome), 'Terracota');
    await userEvent.type(screen.getByLabelText(T.linha.marca), 'Círculo');
    await userEvent.type(screen.getByLabelText(T.linha.codigo), '4456');
    const hex = screen.getByLabelText(T.linha.corHex);
    await userEvent.clear(hex);
    await userEvent.type(hex, '#C66B3D');
    const q = screen.getByLabelText(T.quantidade.rotulo);
    await userEvent.clear(q);
    await userEvent.type(q, '1,5');
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    expect(criarLinha).toHaveBeenCalledWith(expect.objectContaining({
      nome: 'Terracota', marca: 'Círculo', codigo: '4456', cor_hex: '#c66b3d', quantidade: 1.5, origem: 'manual',
    }));
    expect(aoSalvar).toHaveBeenCalled();
  });

  it('não salva sem nome', async () => {
    criarLinha.mockClear();
    render(<FormLinha aoSalvar={() => {}} aoCancelar={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    expect(screen.getByText(T.linha.nomeObrigatorio)).toBeInTheDocument();
    expect(criarLinha).not.toHaveBeenCalled();
  });
});
