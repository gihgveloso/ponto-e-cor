import { describe, it, expect } from 'vitest';
import { lerQuantidade, formatarQuantidade } from '../../src/cesta/quantidade';

describe('quantidade em novelos', () => {
  it('aceita vírgula', () => expect(lerQuantidade('1,5')).toBe(1.5));
  it('aceita inteiro', () => expect(lerQuantidade('2')).toBe(2));
  it('aceita ponto', () => expect(lerQuantidade(' 0.25 ')).toBe(0.25));
  it('recusa negativo', () => expect(lerQuantidade('-1')).toBeNull());
  it('recusa acima de 9999', () => expect(lerQuantidade('10000')).toBeNull());
  it('recusa texto', () => expect(lerQuantidade('abc')).toBeNull());
  it('recusa vazio', () => expect(lerQuantidade('')).toBeNull());
  it('arredonda em duas casas', () => expect(lerQuantidade('1,333')).toBe(1.33));
  it('formata em português', () => {
    expect(formatarQuantidade(1)).toBe('1 novelo');
    expect(formatarQuantidade(1.5)).toBe('1,5 novelos');
    expect(formatarQuantidade(0.5)).toBe('0,5 novelo');
    expect(formatarQuantidade(0)).toBe('0 novelo');
  });
});
