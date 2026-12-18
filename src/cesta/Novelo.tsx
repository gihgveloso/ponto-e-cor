import { urlAsset } from '../ui/assets';

/** Cada linha aparece como um novelo pintado na cor dela (A01, ou A02 quando sobra menos de um). */
export function Novelo({ cor, quantidade, tamanho = 64 }: { cor: string; quantidade: number; tamanho?: number }) {
  const img = urlAsset(quantidade < 1 ? 'noveloMetade' : 'noveloInteiro');
  const mascara = `url("${img}")`;
  return (
    <span className="novelo" style={{ width: tamanho, height: tamanho }} aria-hidden="true">
      <span className="novelo-cor" style={{ backgroundColor: cor, maskImage: mascara, WebkitMaskImage: mascara }} />
      <img src={img} alt="" width={tamanho} height={tamanho} />
    </span>
  );
}
