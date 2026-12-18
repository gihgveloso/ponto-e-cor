// Mapa das funções de api/ usadas também no servidor local do Vite.
import { tratarExclusao } from './excluir-conta';
import { tratarLeitura } from './ler-rotulo';

export type Handler = (pedido: Request, env: Record<string, string | undefined>) => Promise<Response>;
export const rotas: Record<string, Handler> = {
  'excluir-conta': (p, env) => tratarExclusao(p, env),
  'ler-rotulo': (p, env) => tratarLeitura(p, env),
};
