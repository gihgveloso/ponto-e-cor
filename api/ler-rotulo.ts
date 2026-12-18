// Função serverless da Vercel (runtime Node). A chave do Gemini é lida só aqui.
import { tratarLeitura } from '../server/ler-rotulo.js';

export const POST = (pedido: Request) => tratarLeitura(pedido, process.env);
export const maxDuration = 30;
