import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';

export const A = '00000000-0000-0000-0000-00000000000a';
export const B = '00000000-0000-0000-0000-00000000000b';

/** Banco novo com o stub do Supabase, as migrações e duas contas (A e B). */
export async function bancoNovo() {
  const db = new PGlite();
  await db.exec(readFileSync('tests/banco/stub-supabase.sql', 'utf8'));
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'));
  await db.exec(`insert into auth.users values ('${A}', 'a@x.com'), ('${B}', 'b@x.com')`);
  return db;
}

/** Roda o SQL como a conta indicada (ou como o servidor, com 'service') e volta ao superusuário. */
export async function como(db: PGlite, quem: string, sql: string, params: unknown[] = []) {
  const papel = quem === 'service' ? 'service_role' : 'authenticated';
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${quem === 'service' ? '' : quem}', false); set role ${papel};`);
  try {
    return await db.query(sql, params);
  } finally {
    await db.exec('reset role');
  }
}
