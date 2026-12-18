import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import { T } from '../textos';
import { Botao } from '../ui/Botao';

export function Conta({ usuario }: { usuario: User }) {
  const [confirmando, setConfirmando] = useState(false);
  const [palavra, setPalavra] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function excluir() {
    setErro(null);
    const { data } = await supabase.auth.getSession();
    const r = await fetch('/api/excluir-conta', {
      method: 'POST',
      headers: { authorization: `Bearer ${data.session?.access_token ?? ''}` },
    });
    if (!r.ok) return setErro(T.conta.erroExcluir);
    await supabase.auth.signOut();
  }

  return (
    <section className="tela">
      <h1>{T.conta.titulo}</h1>
      <p className="detalhe">{usuario.email}</p>
      <Botao variante="secundario" onClick={() => supabase.auth.signOut()}>{T.conta.sair}</Botao>
      <div className="cartao zona-perigo">
        {!confirmando ? (
          <Botao variante="perigo" onClick={() => setConfirmando(true)}>{T.conta.excluir}</Botao>
        ) : (
          <>
            <p>{T.conta.excluirAviso}</p>
            <div className="campo">
              <label htmlFor="confirmar">{T.conta.excluirConfirmar}</label>
              <input id="confirmar" value={palavra} onChange={(e) => setPalavra(e.target.value)} autoCapitalize="none" />
            </div>
            {erro && <p className="erro" role="alert">{erro}</p>}
            <Botao variante="perigo" disabled={palavra.trim().toLowerCase() !== T.conta.palavraConfirmar} onClick={excluir}>
              {T.conta.excluirDefinitivo}
            </Botao>
            <Botao variante="texto" onClick={() => { setConfirmando(false); setPalavra(''); }}>{T.geral.cancelar}</Botao>
          </>
        )}
      </div>
    </section>
  );
}
