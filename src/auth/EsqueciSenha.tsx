import { useState, type FormEvent } from 'react';
import { supabase } from '../supabase';
import { T } from '../textos';
import { Botao } from '../ui/Botao';
import { SENHA_MINIMA } from './Entrada';

type Props = { emailInicial: string; aoTerminar: () => void; aoVoltar: () => void };

export function EsqueciSenha({ emailInicial, aoTerminar, aoVoltar }: Props) {
  const [etapa, setEtapa] = useState<'email' | 'codigo'>('email');
  const [email, setEmail] = useState(emailInicial);
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function pedirCodigo(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro(T.auth.emailInvalido);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) return setErro(T.geral.erroGenerico);
    setEtapa('codigo');
  }

  async function trocar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < SENHA_MINIMA) return setErro(T.auth.senhaCurta);
    const v = await supabase.auth.verifyOtp({ email: email.trim(), token: codigo.trim(), type: 'recovery' });
    if (v.error) return setErro(T.auth.codigoInvalido);
    const u = await supabase.auth.updateUser({ password: senha });
    if (u.error) return setErro(T.geral.erroGenerico);
    aoTerminar();
  }

  return (
    <div>
      <h1>{T.auth.esqueci}</h1>
      {etapa === 'email' ? (
        <form onSubmit={pedirCodigo} noValidate>
          <div className="campo">
            <label htmlFor="email-rec">{T.auth.email}</label>
            <input id="email-rec" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Botao type="submit" className="largura-total">{T.auth.enviarCodigo}</Botao>
        </form>
      ) : (
        <form onSubmit={trocar} noValidate>
          <p>{T.auth.codigoEnviado}</p>
          <div className="campo">
            <label htmlFor="codigo">{T.auth.codigo}</label>
            <input id="codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="detalhe-input" value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
          </div>
          <div className="campo">
            <label htmlFor="nova-senha">{T.auth.novaSenha}</label>
            <input id="nova-senha" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Botao type="submit" className="largura-total">{T.auth.trocarSenha}</Botao>
        </form>
      )}
      <Botao variante="texto" onClick={aoVoltar}>{T.geral.voltar}</Botao>
    </div>
  );
}
