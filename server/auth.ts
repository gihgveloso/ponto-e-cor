import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { tokenDoPedido } from './resposta.js';

export type Env = Record<string, string | undefined>;
export type CriarCliente = (url: string, chave: string) => SupabaseClient;

/** Cliente do Supabase com a service role. Só existe no servidor. */
export function clienteServidor(env: Env, criar: CriarCliente = (u, k) => createClient(u, k, { auth: { persistSession: false } })) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Supabase do servidor não configurado');
  return criar(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Confere o token do pedido no Supabase e devolve a conta, ou null. */
export async function usuarioDoPedido(pedido: Request, cliente: SupabaseClient): Promise<{ id: string } | null> {
  const token = tokenDoPedido(pedido);
  if (!token) return null;
  const { data, error } = await cliente.auth.getUser(token);
  return error || !data.user ? null : { id: data.user.id };
}
