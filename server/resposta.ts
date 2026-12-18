export const json = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const tokenDoPedido = (pedido: Request): string | null =>
  pedido.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1] ?? null;
