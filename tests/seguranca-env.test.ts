import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function arquivos(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivos(p) : [p];
  });
}

describe('proteção das chaves', () => {
  it('nenhum arquivo do navegador menciona chaves secretas', () => {
    const achados = arquivos('src').filter((f) => /GEMINI_API_KEY|SERVICE_ROLE/.test(readFileSync(f, 'utf8')));
    expect(achados).toEqual([]);
  });

  it('o build recusa variáveis VITE_ com nome de chave secreta', async () => {
    const { checarVariaveisSecretas } = await import('../vite.config');
    expect(() => checarVariaveisSecretas({ VITE_GEMINI_API_KEY: 'x' })).toThrow();
    expect(() => checarVariaveisSecretas({ VITE_SUPABASE_SERVICE_ROLE_KEY: 'x' })).toThrow();
    expect(() => checarVariaveisSecretas({ VITE_SUPABASE_URL: 'x', VITE_SUPABASE_ANON_KEY: 'y' })).not.toThrow();
  });
});
