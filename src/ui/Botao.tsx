import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: 'principal' | 'secundario' | 'perigo' | 'texto' };

export function Botao({ variante = 'principal', className = '', ...resto }: Props) {
  return <button type="button" className={`botao botao-${variante} ${className}`} {...resto} />;
}
