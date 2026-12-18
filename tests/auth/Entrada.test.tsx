import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';

const auth = {
  signInWithOAuth: vi.fn().mockResolvedValue({ error: null }),
  signInWithPassword: vi.fn().mockResolvedValue({ error: null }),
  signUp: vi.fn().mockResolvedValue({ error: null }),
};
vi.mock('../../src/supabase', () => ({ supabase: { auth } }));
const { Entrada } = await import('../../src/auth/Entrada');

beforeEach(() => vi.clearAllMocks());

describe('Entrada', () => {
  it('entra com Google', async () => {
    render(<Entrada />);
    await userEvent.click(screen.getByRole('button', { name: T.auth.google }));
    expect(auth.signInWithOAuth).toHaveBeenCalledWith(expect.objectContaining({ provider: 'google' }));
  });

  it('cria conta com email e senha', async () => {
    render(<Entrada />);
    await userEvent.click(screen.getByRole('button', { name: T.auth.irParaCriar }));
    await userEvent.type(screen.getByLabelText(T.auth.email), 'ana@exemplo.com');
    await userEvent.type(screen.getByLabelText(T.auth.senha), 'novelo123');
    await userEvent.click(screen.getByRole('button', { name: T.auth.criarConta }));
    expect(auth.signUp).toHaveBeenCalledWith({ email: 'ana@exemplo.com', password: 'novelo123' });
  });

  it('senha curta mostra aviso e não chama nada', async () => {
    render(<Entrada />);
    await userEvent.click(screen.getByRole('button', { name: T.auth.irParaCriar }));
    await userEvent.type(screen.getByLabelText(T.auth.email), 'ana@exemplo.com');
    await userEvent.type(screen.getByLabelText(T.auth.senha), '123');
    await userEvent.click(screen.getByRole('button', { name: T.auth.criarConta }));
    expect(screen.getByText(T.auth.senhaCurta)).toBeInTheDocument();
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('entra com email e senha, e mostra erro de credencial', async () => {
    auth.signInWithPassword.mockResolvedValueOnce({ error: { message: 'Invalid login credentials' } });
    render(<Entrada />);
    await userEvent.type(screen.getByLabelText(T.auth.email), 'ana@exemplo.com');
    await userEvent.type(screen.getByLabelText(T.auth.senha), 'errada123');
    await userEvent.click(screen.getByRole('button', { name: T.auth.entrar }));
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'ana@exemplo.com', password: 'errada123' });
    expect(await screen.findByText(T.auth.erroEntrar)).toBeInTheDocument();
  });
});
