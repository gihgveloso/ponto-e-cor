import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';

const auth = {
  resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
  updateUser: vi.fn().mockResolvedValue({ error: null }),
};
vi.mock('../../src/supabase', () => ({ supabase: { auth } }));
const { EsqueciSenha } = await import('../../src/auth/EsqueciSenha');
const { NovaSenha } = await import('../../src/auth/NovaSenha');

beforeEach(() => vi.clearAllMocks());

describe('EsqueciSenha', () => {
  it('pede o link por email, voltando para o endereço do app', async () => {
    render(<EsqueciSenha emailInicial="" aoVoltar={() => {}} />);
    await userEvent.type(screen.getByLabelText(T.auth.email), 'ana@exemplo.com');
    await userEvent.click(screen.getByRole('button', { name: T.auth.enviarLink }));
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ana@exemplo.com', { redirectTo: location.origin });
    expect(await screen.findByText(T.auth.linkEnviado)).toBeInTheDocument();
  });

  it('email inválido mostra aviso e não envia', async () => {
    render(<EsqueciSenha emailInicial="" aoVoltar={() => {}} />);
    await userEvent.type(screen.getByLabelText(T.auth.email), 'ana');
    await userEvent.click(screen.getByRole('button', { name: T.auth.enviarLink }));
    expect(screen.getByText(T.auth.emailInvalido)).toBeInTheDocument();
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it('erro do servidor mostra mensagem genérica', async () => {
    auth.resetPasswordForEmail.mockResolvedValueOnce({ error: { message: 'rate limit' } });
    render(<EsqueciSenha emailInicial="ana@exemplo.com" aoVoltar={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: T.auth.enviarLink }));
    expect(await screen.findByText(T.geral.erroGenerico)).toBeInTheDocument();
  });
});

describe('NovaSenha', () => {
  it('troca a senha e avisa quando termina', async () => {
    const aoTerminar = vi.fn();
    render(<NovaSenha aoTerminar={aoTerminar} />);
    await userEvent.type(screen.getByLabelText(T.auth.novaSenha), 'novelo456');
    await userEvent.click(screen.getByRole('button', { name: T.auth.trocarSenha }));
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'novelo456' });
    expect(aoTerminar).toHaveBeenCalled();
  });

  it('senha curta não troca', async () => {
    render(<NovaSenha aoTerminar={() => {}} />);
    await userEvent.type(screen.getByLabelText(T.auth.novaSenha), '123');
    await userEvent.click(screen.getByRole('button', { name: T.auth.trocarSenha }));
    expect(screen.getByText(T.auth.senhaCurta)).toBeInTheDocument();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});
