import { useEffect, useState } from 'react';
import { T } from '../textos';
import { formatarNumero, lerQuantidade, QUANTIDADE_MAXIMA } from '../cesta/quantidade';

type Props = { id: string; valor: number; aoMudar: (n: number) => void; aoValidar?: (valida: boolean) => void; passo?: number };

/** Quantidade de novelos com botões de meio em meio e digitação livre (aceita vírgula). */
export function CampoQuantidade({ id, valor, aoMudar, aoValidar, passo = 0.5 }: Props) {
  const [texto, setTexto] = useState(formatarNumero(valor));
  const [erro, setErro] = useState(false);
  useEffect(() => setTexto(formatarNumero(valor)), [valor]);

  function mudarTexto(t: string) {
    setTexto(t);
    aoValidar?.(lerQuantidade(t) !== null);
  }

  const aplicar = (n: number) => {
    setErro(false);
    aoValidar?.(true);
    aoMudar(Math.min(QUANTIDADE_MAXIMA, Math.max(0, Math.round(n * 100) / 100)));
  };
  function confirmar() {
    const n = lerQuantidade(texto);
    if (n === null) return setErro(true);
    setErro(false);
    if (n !== valor) aplicar(n);
  }

  return (
    <div className="campo">
      <label htmlFor={id}>{T.quantidade.rotulo}</label>
      <div className="quantidade">
        <button type="button" className="botao botao-secundario quantidade-botao" aria-label={T.quantidade.menos} onClick={() => aplicar(valor - passo)}>−</button>
        <input id={id} inputMode="decimal" value={texto} onChange={(e) => mudarTexto(e.target.value)} onBlur={confirmar}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); confirmar(); } }} aria-invalid={erro} />
        <button type="button" className="botao botao-secundario quantidade-botao" aria-label={T.quantidade.mais} onClick={() => aplicar(valor + passo)}>+</button>
      </div>
      {erro && <p className="erro" role="alert">{T.quantidade.invalida}</p>}
    </div>
  );
}
