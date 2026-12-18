import { useEffect, useState } from 'react';

// Rotas por hash: funcionam em qualquer hospedagem estática e no PWA instalado.
export type Rota =
  | { tela: 'entrada' }
  | { tela: 'cesta' }
  | { tela: 'linha'; id: string }
  | { tela: 'nova-linha' }
  | { tela: 'nova-foto' }
  | { tela: 'paletas' }
  | { tela: 'projetos' }
  | { tela: 'conta' };

const SIMPLES = ['entrada', 'cesta', 'nova-linha', 'nova-foto', 'paletas', 'projetos', 'conta'] as const;

export function lerRota(hash: string): Rota {
  const h = hash.replace(/^#/, '');
  const m = h.match(/^linha-([\w-]+)$/);
  if (m) return { tela: 'linha', id: m[1] };
  const simples = SIMPLES.find((s) => s === h);
  return simples ? ({ tela: simples } as Rota) : { tela: 'cesta' };
}

export function hashDaRota(r: Rota): string {
  return r.tela === 'linha' ? `#linha-${r.id}` : `#${r.tela}`;
}

export function irPara(r: Rota): void {
  location.hash = hashDaRota(r);
}

export function useRota(): Rota {
  const [rota, setRota] = useState<Rota>(() => lerRota(location.hash));
  useEffect(() => {
    const aoMudar = () => {
      setRota(lerRota(location.hash));
      window.scrollTo({ top: 0 });
    };
    addEventListener('hashchange', aoMudar);
    return () => removeEventListener('hashchange', aoMudar);
  }, []);
  return rota;
}
