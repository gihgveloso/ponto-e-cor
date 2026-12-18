import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../supabase';

export function useSessao() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [recuperando, setRecuperando] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUsuario(data.session?.user ?? null);
      setCarregando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      setUsuario(sessao?.user ?? null);
      // O link de recuperação de senha entra como sessão, mas a pessoa precisa antes escolher a nova senha.
      if (evento === 'PASSWORD_RECOVERY') setRecuperando(true);
      if (evento === 'SIGNED_OUT') setRecuperando(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const terminarRecuperacao = useCallback(() => setRecuperando(false), []);
  return { usuario, carregando, recuperando, terminarRecuperacao };
}
