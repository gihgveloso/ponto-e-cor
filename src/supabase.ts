import { createClient } from '@supabase/supabase-js';

// Só a URL e a chave anon vão para o navegador. As regras de acesso do banco protegem os dados.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL ?? 'http://localhost:54321',
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'anon-local',
);
