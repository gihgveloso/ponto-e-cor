import { supabase } from '../supabase';
import type { Pixels } from '../cor/dominante';

export const LADO_MAIOR = 1600;
export const QUALIDADE_JPEG = 0.85;

export function medidasReduzidas(largura: number, altura: number, ladoMaior = LADO_MAIOR) {
  const fator = Math.min(1, ladoMaior / Math.max(largura, altura));
  return { largura: Math.round(largura * fator), altura: Math.round(altura * fator) };
}

export type FotoReduzida = { blob: Blob; largura: number; altura: number; pixels: Pixels };

/** Reduz a foto no aparelho (lado maior de 1600 px), respeitando a orientação da câmera, e gera JPEG. */
export async function reduzirFoto(arquivo: File, ladoMaior = LADO_MAIOR): Promise<FotoReduzida> {
  const bitmap = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
  const { largura, altura } = medidasReduzidas(bitmap.width, bitmap.height, ladoMaior);
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('canvas indisponível');
  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close?.();
  const pixels = ctx.getImageData(0, 0, largura, altura);
  const blob = await new Promise<Blob>((ok, falha) =>
    canvas.toBlob((b) => (b ? ok(b) : falha(new Error('falha ao gerar JPEG'))), 'image/jpeg', QUALIDADE_JPEG),
  );
  return { blob, largura, altura, pixels };
}

/** Envia a foto para a pasta privada da conta e devolve o caminho guardado na linha. */
export async function enviarFoto(userId: string, blob: Blob): Promise<string> {
  const caminho = `${userId}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from('fotos').upload(caminho, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  return caminho;
}

export function blobParaDataUrl(blob: Blob): Promise<string> {
  return new Promise((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result));
    leitor.onerror = () => falha(leitor.error);
    leitor.readAsDataURL(blob);
  });
}
