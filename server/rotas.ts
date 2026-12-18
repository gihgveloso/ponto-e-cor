// Mapa das funções de api/ usadas também no servidor local do Vite.
export type Handler = (pedido: Request, env: Record<string, string | undefined>) => Promise<Response>;
export const rotas: Record<string, Handler> = {};
