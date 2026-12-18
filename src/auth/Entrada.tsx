import { useState, type FormEvent } from 'react';
import { supabase } from '../supabase';
import { T } from '../textos';
import { Botao } from '../ui/Botao';
import { Flor } from '../ui/Flor';
import { urlAsset } from '../ui/assets';
import { EsqueciSenha } from './EsqueciSenha';

export const SENHA_MINIMA = 8;

export function Entrada() {
  const [modo, setModo] = useState<'entrar' | 'criar' | 'esqueci'>('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (modo === 'esqueci')
    return (
      <section className="tela entrada">
        <EsqueciSenha emailInicial={email} aoTerminar={() => setModo('entrar')} aoVoltar={() => setModo('entrar')} />
      </section>
    );

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErro(T.auth.emailInvalido);
    if (senha.length < SENHA_MINIMA) return setErro(T.auth.senhaCurta);
    setEnviando(true);
    const dados = { email: email.trim(), password: senha };
    const { error } = modo === 'criar' ? await supabase.auth.signUp(dados) : await supabase.auth.signInWithPassword(dados);
    setEnviando(false);
    if (error) setErro(modo === 'criar' ? T.auth.erroCriar : T.auth.erroEntrar);
  }

  return (
    <section className="tela entrada">
      <img className="entrada-ilustracao" src={urlAsset('gatoCesta')} alt="" width={240} height={240} />
      <h1 className="entrada-titulo">
        <Flor cor="var(--amarelo)" /> {T.app.nome} <Flor cor="var(--rosa)" />
      </h1>
      <p className="entrada-subtitulo">{T.auth.boasVindas}</p>

      <Botao variante="secundario" className="largura-total" onClick={() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })}>
        {T.auth.google}
      </Botao>
      <p className="separador">{T.auth.ou}</p>

      <form onSubmit={enviar} noValidate>
        <div className="campo">
          <label htmlFor="email">{T.auth.email}</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="senha">{T.auth.senha}</label>
          <input id="senha" type="password" autoComplete={modo === 'criar' ? 'new-password' : 'current-password'} value={senha} onChange={(e) => setSenha(e.target.value)} />
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <Botao type="submit" className="largura-total" disabled={enviando}>
          {modo === 'criar' ? T.auth.criarConta : T.auth.entrar}
        </Botao>
      </form>

      <div className="entrada-links">
        <Botao variante="texto" onClick={() => { setErro(null); setModo(modo === 'criar' ? 'entrar' : 'criar'); }}>
          {modo === 'criar' ? T.auth.irParaEntrar : T.auth.irParaCriar}
        </Botao>
        {modo === 'entrar' && <Botao variante="texto" onClick={() => setModo('esqueci')}>{T.auth.esqueci}</Botao>}
      </div>
    </section>
  );
}
