// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { tratarExclusao } from '../../server/excluir-conta';

const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'srv' };

function clienteFalso(usuario: { id: string } | null) {
  const ordem: string[] = [];
  const cliente = {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: usuario }, error: usuario ? null : { message: 'x' } }),
      admin: { deleteUser: vi.fn(async () => { ordem.push('usuario'); return { error: null }; }) },
    },
    storage: {
      from: vi.fn(() => ({
        list: vi.fn().mockResolvedValue({ data: [{ name: 'a.jpg' }, { name: 'b.jpg' }], error: null }),
        remove: vi.fn(async (caminhos: string[]) => { ordem.push('fotos:' + caminhos.join(',')); return { error: null }; }),
      })),
    },
  };
  return { cliente, ordem };
}

const pedido = (token?: string) =>
  new Request('http://app/api/excluir-conta', { method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {} });

describe('excluir conta', () => {
  it('sem token responde 401', async () => {
    const { cliente } = clienteFalso(null);
    const r = await tratarExclusao(pedido(), env, () => cliente as never);
    expect(r.status).toBe(401);
  });

  it('token inválido responde 401 e não apaga nada', async () => {
    const { cliente, ordem } = clienteFalso(null);
    const r = await tratarExclusao(pedido('ruim'), env, () => cliente as never);
    expect(r.status).toBe(401);
    expect(ordem).toEqual([]);
  });

  it('apaga as fotos da pasta da conta e depois o usuário', async () => {
    const { cliente, ordem } = clienteFalso({ id: 'u1' });
    const r = await tratarExclusao(pedido('bom'), env, () => cliente as never);
    expect(r.status).toBe(200);
    expect(ordem).toEqual(['fotos:u1/a.jpg,u1/b.jpg', 'usuario']);
    expect(cliente.auth.admin.deleteUser).toHaveBeenCalledWith('u1');
  });

  it('só aceita POST', async () => {
    const { cliente } = clienteFalso({ id: 'u1' });
    const r = await tratarExclusao(new Request('http://app/api/excluir-conta'), env, () => cliente as never);
    expect(r.status).toBe(405);
  });
});
