import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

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

export const manifesto = {
  name: 'Ponto e Cor',
  short_name: 'Ponto e Cor',
  description: 'Suas linhas de crochê, suas paletas e suas peças.',
  lang: 'pt-BR',
  start_url: '/',
  display: 'standalone' as const,
  orientation: 'portrait' as const,
  theme_color: '#6CA24A',
  background_color: '#FFF7E6',
  icons: [
    { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  checarVariaveisSecretas(env);
  return {
    plugins: [
      react(),
      apiLocal(env),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script-defer',
        manifest: manifesto,
        // Só guarda os arquivos do app; dados e fotos sempre vêm da internet.
        workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'], navigateFallbackDenylist: [/^\/api\//], maximumFileSizeToCacheInBytes: 3_000_000 },
      }),
    ],
    build: { assetsInlineLimit: 0 },
  };
});
