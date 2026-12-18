import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';

const criarLinha = vi.fn(async (d: object) => ({ id: 'n1', ...d }));
vi.mock('../../src/cesta/linhas', () => ({ criarLinha }));
const { FormLinha } = await import('../../src/cesta/FormLinha');
const { CampoQuantidade } = await import('../../src/ui/CampoQuantidade');

describe('quantidade inválida', () => {
  it('bloqueia o Salvar em vez de salvar o valor antigo', async () => {
    render(<FormLinha aoSalvar={() => {}} aoCancelar={() => {}} />);
    await userEvent.type(screen.getByLabelText(T.linha.nome), 'Mel');
    const q = screen.getByLabelText(T.quantidade.rotulo);
    await userEvent.clear(q);
    await userEvent.type(q, '-2');
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    expect(criarLinha).not.toHaveBeenCalled();
    expect(screen.getByText(T.quantidade.invalida)).toBeInTheDocument();
  });

  it('+ não passa de 9999', async () => {
    const aoMudar = vi.fn();
    render(<CampoQuantidade id="q" valor={9999} aoMudar={aoMudar} />);
    await userEvent.click(screen.getByRole('button', { name: T.quantidade.mais }));
    expect(aoMudar).toHaveBeenCalledWith(9999);
  });
});
