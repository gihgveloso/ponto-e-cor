// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';

// A Vercel compila cada arquivo de api/ e server/ separado e roda como ESM do Node,
// que exige a extensão .js nos imports relativos.
describe('imports das funções', () => {
  for (const pasta of ['api', 'server']) {
    for (const f of readdirSync(pasta).filter((n) => n.endsWith('.ts'))) {
      it(`${pasta}/${f} usa .js nos imports relativos`, () => {
        const src = readFileSync(`${pasta}/${f}`, 'utf8');
        const semExtensao = [...src.matchAll(/from\s+['"](\.{1,2}\/[^'"]+)['"]/g)].map((m) => m[1]).filter((p) => !p.endsWith('.js'));
        expect(semExtensao).toEqual([]);
      });
    }
  }
});
