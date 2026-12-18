import { describe, it, expect, vi } from 'vitest';

const upload = vi.fn().mockResolvedValue({ error: null });
vi.mock('../../src/supabase', () => ({ supabase: { storage: { from: vi.fn(() => ({ upload })) } } }));
const { enviarFoto } = await import('../../src/foto/reduzir');

describe('enviarFoto', () => {
  it('envia para a pasta da conta e devolve o caminho', async () => {
    const caminho = await enviarFoto('u1', new Blob(['x'], { type: 'image/jpeg' }));
    expect(caminho).toMatch(/^u1\/[0-9a-f-]{36}\.jpg$/);
    expect(upload).toHaveBeenCalledWith(caminho, expect.any(Blob), { contentType: 'image/jpeg', upsert: false });
  });
});
