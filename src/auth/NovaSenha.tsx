import { useState, type FormEvent } from 'react';
import { supabase } from '../supabase';
import { T } from '../textos';
import { Botao } from '../ui/Botao';
import { SENHA_MINIMA } from './Entrada';

/** Tela que abre quando a pessoa chega pelo link de recuperação de senha. */
export function NovaSenha({ aoTerminar }: { aoTerminar: () => void }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function trocar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < SENHA_MINIMA) return setErro(T.auth.senhaCurta);
    const { error } = await supabase.auth.updateUser({ password: senha });
    if (error) return setErro(T.geral.erroGenerico);
    aoTerminar();
  }

  return (
    <section className="tela entrada">
      <h1>{T.auth.novaSenhaTitulo}</h1>
      <form onSubmit={trocar} noValidate>
        <div className="campo">
          <label htmlFor="nova-senha">{T.auth.novaSenha}</label>
          <input id="nova-senha" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <Botao type="submit" className="largura-total">{T.auth.trocarSenha}</Botao>
      </form>
    </section>
  );
}
