// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { bancoNovo, como, A, B } from './banco';

let db: PGlite;
beforeEach(async () => { db = await bancoNovo(); });

const novaLinha = (cor = '#6ca24a') => `insert into linhas (nome, cor_hex) values ('Verde folha', '${cor}') returning id`;

describe('regras de acesso das linhas', () => {
  it('cada conta vê só as próprias linhas', async () => {
    await como(db, A, novaLinha());
    expect((await como(db, A, 'select * from linhas')).rows).toHaveLength(1);
    expect((await como(db, B, 'select * from linhas')).rows).toHaveLength(0);
  });

  it('B não altera nem apaga a linha de A', async () => {
    const id = (await como(db, A, novaLinha())).rows[0] as { id: string };
    await como(db, B, `update linhas set quantidade = 0 where id = $1`, [id.id]);
    await como(db, B, `delete from linhas where id = $1`, [id.id]);
    const r = await como(db, A, 'select quantidade from linhas');
    expect(r.rows).toEqual([{ quantidade: '1.00' }]);
  });

  it('não dá para criar linha em nome de outra conta', async () => {
    await expect(como(db, B, `insert into linhas (user_id, nome, cor_hex) values ('${A}', 'x', '#000000')`)).rejects.toThrow();
  });

  it('quantidade negativa e cor fora do formato são recusadas', async () => {
    await expect(como(db, A, `insert into linhas (nome, cor_hex, quantidade) values ('x', '#000000', -1)`)).rejects.toThrow();
    await expect(como(db, A, `insert into linhas (nome, cor_hex) values ('x', 'verde')`)).rejects.toThrow();
  });

  it('aceita meio novelo', async () => {
    await como(db, A, `insert into linhas (nome, cor_hex, quantidade) values ('x', '#000000', 0.5)`);
    expect((await como(db, A, 'select quantidade from linhas')).rows).toEqual([{ quantidade: '0.50' }]);
  });
});

describe('catálogo compartilhado', () => {
  const registrar = `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('circulo|8001', 'Círculo', '8001', '#6ca24a')`;

  it('B lê a entrada criada por A', async () => {
    await como(db, A, registrar);
    expect((await como(db, B, 'select cor_hex from catalogo_cores')).rows).toEqual([{ cor_hex: '#6ca24a' }]);
  });

  it('B não altera nem apaga a entrada de A', async () => {
    await como(db, A, registrar);
    await como(db, B, `update catalogo_cores set cor_hex = '#000000'`);
    await como(db, B, `delete from catalogo_cores`);
    expect((await como(db, A, 'select cor_hex from catalogo_cores')).rows).toEqual([{ cor_hex: '#6ca24a' }]);
  });

  it('não dá para registrar em nome de outra pessoa', async () => {
    await expect(como(db, B, `insert into catalogo_cores (chave, marca, codigo, cor_hex, criada_por) values ('x|1', 'x', '1', '#000000', '${A}')`)).rejects.toThrow();
  });
});

describe('limite de leituras', () => {
  it('o navegador não consegue chamar consumir_leitura nem mexer nos contadores', async () => {
    await expect(como(db, A, `select consumir_leitura('${A}', 20, 300)`)).rejects.toThrow();
    await expect(como(db, A, `insert into uso_leitura (user_id, dia, contagem) values ('${A}', current_date, -50)`)).rejects.toThrow();
    await expect(como(db, A, `select * from uso_leitura_app`)).rejects.toThrow();
  });

  it('conta até o limite da conta e depois recusa', async () => {
    const r = [];
    for (let i = 0; i < 3; i++) r.push((await como(db, 'service', `select consumir_leitura('${A}', 2, 300) as r`)).rows[0]);
    expect(r).toEqual([{ r: 'ok' }, { r: 'ok' }, { r: 'limite-conta' }]);
    expect((await como(db, B, `select consumir_leitura('${B}', 2, 300) as r`).catch(() => null))).toBeNull();
  });

  it('respeita o teto do app inteiro', async () => {
    await como(db, 'service', `select consumir_leitura('${A}', 20, 1)`);
    expect((await como(db, 'service', `select consumir_leitura('${B}', 20, 1) as r`)).rows[0]).toEqual({ r: 'limite-app' });
  });

  it('a pessoa vê o próprio uso, não o de outra', async () => {
    await como(db, 'service', `select consumir_leitura('${A}', 20, 300)`);
    expect((await como(db, A, 'select contagem from uso_leitura')).rows).toEqual([{ contagem: 1 }]);
    expect((await como(db, B, 'select contagem from uso_leitura')).rows).toEqual([]);
  });
});

describe('fotos', () => {
  const enviar = (dono: string, nome: string) => `insert into storage.objects (bucket_id, name, owner) values ('fotos', '${nome}', '${dono}')`;

  it('o bucket é privado', async () => {
    expect((await db.query(`select public from storage.buckets where id = 'fotos'`)).rows).toEqual([{ public: false }]);
  });

  it('cada conta envia só na própria pasta', async () => {
    await como(db, A, enviar(A, `${A}/f1.jpg`));
    await expect(como(db, B, enviar(B, `${A}/f2.jpg`))).rejects.toThrow();
  });

  it('B não vê nem apaga a foto de A', async () => {
    await como(db, A, enviar(A, `${A}/f1.jpg`));
    expect((await como(db, B, 'select * from storage.objects')).rows).toHaveLength(0);
    await como(db, B, 'delete from storage.objects');
    expect((await como(db, A, 'select * from storage.objects')).rows).toHaveLength(1);
  });
});

describe('exclusão da conta', () => {
  it('apagar o usuário apaga as linhas e mantém o catálogo sem autor', async () => {
    await como(db, A, novaLinha());
    await como(db, A, `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('m|1', 'm', '1', '#123456')`);
    await db.exec(`delete from auth.users where id = '${A}'`);
    expect((await db.query('select count(*)::int as n from linhas')).rows).toEqual([{ n: 0 }]);
    expect((await db.query('select criada_por from catalogo_cores')).rows).toEqual([{ criada_por: null }]);
  });
});

describe('proteções do catálogo', () => {
  it('a chave é calculada no banco, a partir de marca e código', async () => {
    await como(db, A, `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('qualquer|coisa', 'Círculo', '08001', '#6ca24a')`);
    expect((await db.query('select chave from catalogo_cores')).rows).toEqual([{ chave: 'circulo|8001' }]);
  });

  it('textos longos são recusados', async () => {
    await expect(como(db, A, `insert into catalogo_cores (chave, marca, codigo, nome_cor, cor_hex) values ('x', 'm', '1', repeat('a', 500), '#000000')`)).rejects.toThrow();
    await expect(como(db, A, `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('x', repeat('m', 200), '1', '#000000')`)).rejects.toThrow();
  });

  it('cada conta registra no máximo 50 cores por dia', async () => {
    for (let i = 0; i < 50; i++) await como(db, A, `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('x', 'm', '${i}', '#000000')`);
    await expect(como(db, A, `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('x', 'm', '999', '#000000')`)).rejects.toThrow();
    await como(db, B, `insert into catalogo_cores (chave, marca, codigo, cor_hex) values ('x', 'm', '999', '#000000')`);
  });

  it('o bucket de fotos aceita só JPEG de até 5 MB', async () => {
    expect((await db.query(`select file_size_limit, allowed_mime_types from storage.buckets where id = 'fotos'`)).rows)
      .toEqual([{ file_size_limit: 5242880, allowed_mime_types: ['image/jpeg'] }]);
  });
});
