import { describe, it, expect, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

let ouvinte: (evento: string, sessao: { user: { id: string } } | null) => void = () => {};
const auth = {
  getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
  onAuthStateChange: vi.fn((cb) => { ouvinte = cb; return { data: { subscription: { unsubscribe: vi.fn() } } }; }),
};
vi.mock('../../src/supabase', () => ({ supabase: { auth } }));
const { useSessao } = await import('../../src/auth/useSessao');

describe('useSessao', () => {
  it('marca recuperando quando chega o link de recuperação de senha', async () => {
    const { result } = renderHook(() => useSessao());
    await waitFor(() => expect(result.current.carregando).toBe(false));
    expect(result.current.recuperando).toBe(false);
    act(() => ouvinte('PASSWORD_RECOVERY', { user: { id: 'u1' } }));
    expect(result.current.recuperando).toBe(true);
    expect(result.current.usuario?.id).toBe('u1');
  });

  it('terminar a recuperação volta ao uso normal', async () => {
    const { result } = renderHook(() => useSessao());
    await waitFor(() => expect(result.current.carregando).toBe(false));
    act(() => ouvinte('PASSWORD_RECOVERY', { user: { id: 'u1' } }));
    act(() => result.current.terminarRecuperacao());
    expect(result.current.recuperando).toBe(false);
  });

  it('sair da conta também encerra a recuperação', async () => {
    const { result } = renderHook(() => useSessao());
    await waitFor(() => expect(result.current.carregando).toBe(false));
    act(() => ouvinte('PASSWORD_RECOVERY', { user: { id: 'u1' } }));
    act(() => ouvinte('SIGNED_OUT', null));
    expect(result.current.recuperando).toBe(false);
  });
});
