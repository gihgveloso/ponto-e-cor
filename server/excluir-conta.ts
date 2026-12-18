import { clienteServidor, usuarioDoPedido, type CriarCliente, type Env } from './auth.js';
import { json } from './resposta.js';

/** Apaga as fotos da conta e depois o usuário. As tabelas caem junto pelo "on delete cascade". */
export async function tratarExclusao(pedido: Request, env: Env, criar?: CriarCliente): Promise<Response> {
  if (pedido.method !== 'POST') return json(405, { motivo: 'metodo' });
  const cliente = clienteServidor(env, criar);
  const usuario = await usuarioDoPedido(pedido, cliente);
  if (!usuario) return json(401, { motivo: 'login' });

  const fotos = cliente.storage.from('fotos');
  for (;;) {
    const { data, error } = await fotos.list(usuario.id, { limit: 1000 });
    if (error) return json(500, { motivo: 'fotos' });
    if (!data?.length) break;
    const r = await fotos.remove(data.map((f) => `${usuario.id}/${f.name}`));
    if (r.error) return json(500, { motivo: 'fotos' });
    if (data.length < 1000) break;
  }
  const { error } = await cliente.auth.admin.deleteUser(usuario.id);
  if (error) return json(500, { motivo: 'usuario' });
  return json(200, { ok: true });
}
