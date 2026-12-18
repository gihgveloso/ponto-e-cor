// Função serverless da Vercel (runtime Node).
import { tratarExclusao } from '../server/excluir-conta.js';

export const POST = (pedido: Request) => tratarExclusao(pedido, process.env);
