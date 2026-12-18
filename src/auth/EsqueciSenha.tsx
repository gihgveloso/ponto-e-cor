import { useState, type FormEvent } from 'react';
import { supabase } from '../supabase';
import { T } from '../textos';
import { Botao } from '../ui/Botao';

type Props = { emailInicial: string; aoVoltar: () => void };

/** Pede o link de recuperação. O email do Supabase leva a pessoa de volta ao app, na tela de nova senha. */
export function EsqueciSenha({ emailInicial, aoVoltar }: Props) {
  const [email, setEmail] = useState(emailInicial);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function pedir(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro(T.auth.emailInvalido);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin });
    if (error) return setErro(T.geral.erroGenerico);
    setEnviado(true);
  }

  return (
    <div>
      <h1>{T.auth.esqueci}</h1>
      {enviado ? (
        <p className="aviso" role="status">{T.auth.linkEnviado}</p>
      ) : (
        <form onSubmit={pedir} noValidate>
          <div className="campo">
            <label htmlFor="email-rec">{T.auth.email}</label>
            <input id="email-rec" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Botao type="submit" className="largura-total">{T.auth.enviarLink}</Botao>
        </form>
      )}
      <Botao variante="texto" onClick={aoVoltar}>{T.geral.voltar}</Botao>
    </div>
  );
}
