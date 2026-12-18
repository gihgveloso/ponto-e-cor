import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';

const auth = {
  resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
  verifyOtp: vi.fn().mockResolvedValue({ error: null }),
  updateUser: vi.fn().mockResolvedValue({ error: null }),
};
vi.mock('../../src/supabase', () => ({ supabase: { auth } }));
const { EsqueciSenha } = await import('../../src/auth/EsqueciSenha');

describe('EsqueciSenha', () => {
  it('envia o código, confere e troca a senha', async () => {
    const aoTerminar = vi.fn();
    render(<EsqueciSenha emailInicial="" aoTerminar={aoTerminar} aoVoltar={() => {}} />);
    await userEvent.type(screen.getByLabelText(T.auth.email), 'ana@exemplo.com');
    await userEvent.click(screen.getByRole('button', { name: T.auth.enviarCodigo }));
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ana@exemplo.com');
    await userEvent.type(await screen.findByLabelText(T.auth.codigo), '123456');
    await userEvent.type(screen.getByLabelText(T.auth.novaSenha), 'novelo456');
    await userEvent.click(screen.getByRole('button', { name: T.auth.trocarSenha }));
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: 'ana@exemplo.com', token: '123456', type: 'recovery' });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'novelo456' });
    expect(aoTerminar).toHaveBeenCalled();
  });

  it('código errado mostra aviso e não troca a senha', async () => {
    auth.verifyOtp.mockResolvedValueOnce({ error: { message: 'Token has expired or is invalid' } });
    auth.updateUser.mockClear();
    render(<EsqueciSenha emailInicial="ana@exemplo.com" aoTerminar={() => {}} aoVoltar={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: T.auth.enviarCodigo }));
    await userEvent.type(await screen.findByLabelText(T.auth.codigo), '000000');
    await userEvent.type(screen.getByLabelText(T.auth.novaSenha), 'novelo456');
    await userEvent.click(screen.getByRole('button', { name: T.auth.trocarSenha }));
    expect(await screen.findByText(T.auth.codigoInvalido)).toBeInTheDocument();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});
