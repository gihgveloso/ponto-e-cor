import { describe, it, expect, vi, beforeEach } from 'vitest';
import { medidasReduzidas, reduzirFoto } from '../../src/foto/reduzir';

describe('medidas reduzidas', () => {
  it('4000×3000 vira 1600×1200', () => expect(medidasReduzidas(4000, 3000)).toEqual({ largura: 1600, altura: 1200 }));
  it('retrato 3000×4000 vira 1200×1600', () => expect(medidasReduzidas(3000, 4000)).toEqual({ largura: 1200, altura: 1600 }));
  it('foto pequena fica como está', () => expect(medidasReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 }));
});

describe('reduzirFoto', () => {
  const bitmap = { width: 4000, height: 3000, close: vi.fn() };
  const contexto = { drawImage: vi.fn(), getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 })) };
  beforeEach(() => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(contexto as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, cb, tipo) {
      cb(new Blob(['x'], { type: tipo }));
    });
  });

  it('respeita a orientação da foto, reduz e gera JPEG', async () => {
    const r = await reduzirFoto(new File(['x'], 'IMG_0001.HEIC', { type: 'image/heic' }));
    expect(createImageBitmap).toHaveBeenCalledWith(expect.any(File), { imageOrientation: 'from-image' });
    expect(r.largura).toBe(1600);
    expect(r.altura).toBe(1200);
    expect(r.blob.type).toBe('image/jpeg');
    expect(contexto.drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 1600, 1200);
  });
});
