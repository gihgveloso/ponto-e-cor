import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Trava de segurança: o build para se alguém tentar expor um segredo com o prefixo VITE_. */
export function checarVariaveisSecretas(env: Record<string, string | undefined>): void {
  const vazadas = Object.keys(env).filter(
    (k) => k.startsWith('VITE_') && /SERVICE_ROLE|SECRET|GEMINI|PRIVATE|TOKEN/i.test(k),
  );
  if (vazadas.length) {
    throw new Error(`Não exponha segredos ao navegador: renomeie ${vazadas.join(', ')} sem o prefixo VITE_.`);
  }
}

// Em desenvolvimento, /api/<nome> roda no próprio servidor do Vite, com os handlers de server/rotas.ts.
function apiLocal(env: Record<string, string>): Plugin {
  return {
    name: 'api-local',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const nome = (req.url ?? '').replace(/^\//, '').split('?')[0];
        const { rotas } = await server.ssrLoadModule('/server/rotas.ts');
        const handler = rotas[nome];
        if (!handler) return next();
        const partes: Buffer[] = [];
        for await (const c of req) partes.push(c as Buffer);
        const pedido = new Request(`http://${req.headers.host}/api/${nome}`, {
          method: req.method,
          headers: req.headers as Record<string, string>,
          body: ['GET', 'HEAD'].includes(req.method ?? '') ? undefined : Buffer.concat(partes),
        });
        const resposta: Response = await handler(pedido, env);
        res.statusCode = resposta.status;
        resposta.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await resposta.arrayBuffer()));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  checarVariaveisSecretas(env);
  return {
    plugins: [react(), apiLocal(env)],
    build: { assetsInlineLimit: 0 },
  };
});
