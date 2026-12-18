# Configurar Supabase, login do Google e Vercel

Roteiro para fazer uma vez. Onde aparecer `SEU-PROJETO`, use o identificador do seu projeto no Supabase.

## 1. Criar o projeto no Supabase

1. Em supabase.com, crie um projeto chamado `ponto-e-cor`, na região São Paulo (`sa-east-1`).
2. Em Project Settings > API, anote: Project URL, chave `anon` e chave `service_role`. A `service_role` é secreta.

## 2. Criar as tabelas

No SQL Editor do Supabase, rode os arquivos de `supabase/migrations/` em ordem (`0001_base.sql`, depois `0002_protecoes.sql`): cole o conteúdo e clique em Run. Cada fase nova traz arquivos novos nessa pasta, que se rodam do mesmo jeito.

## 3. Login por email e senha

1. Authentication > Sign In / Providers > Email: deixe ligado e **desligue "Confirm email"**. Assim a conta já entra na hora.
2. Não precisa mexer nos templates de email. Na recuperação de senha, o email padrão do Supabase leva um link que abre o app na tela de nova senha. (Para editar os templates o Supabase exige um servidor de email próprio, o que não é necessário aqui.)

## 4. Login com Google

1. No Google Cloud Console, crie um projeto `ponto-e-cor`.
2. Em Google Auth Platform > Branding: nome do app "Ponto e Cor", seu email de suporte, a **página inicial** (`https://ponto-e-cor.vercel.app`) e a **política de privacidade** (`https://ponto-e-cor.vercel.app/privacidade.html`, página que vem no app; troque `CONTATO_AQUI` nela pelo seu email de contato). Não envie logo (logo exige verificação).
3. Em Audience: tipo External, e clique em **Publish app** para ficar "In production". Com só os escopos básicos, o Google não pede revisão.
4. Em Data Access: deixe só `openid`, `.../auth/userinfo.email` e `.../auth/userinfo.profile`.
5. Em Clients: crie um cliente "Web application" com o redirecionamento autorizado
   `https://SEU-PROJETO.supabase.co/auth/v1/callback`.
6. Copie o Client ID e o Client Secret para Supabase > Authentication > Sign In / Providers > Google, e ligue o provedor.

## 5. Endereços permitidos

Supabase > Authentication > URL Configuration:
- Site URL: o endereço do app na Vercel (por exemplo `https://ponto-e-cor.vercel.app`).
- Redirect URLs: `https://ponto-e-cor.vercel.app/**` e `http://localhost:5173/**`.

## 6. Variáveis na Vercel

Em Settings > Environment Variables do projeto `ponto-e-cor`:

| Nome | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_ANON_KEY` | chave `anon` |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | chave `service_role` (secreta) |
| `GEMINI_API_KEY` | a mesma do Pantry Pop |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |
| `LIMITE_DIARIO_CONTA` | `20` |
| `LIMITE_DIARIO_APP` | `300` |

Para rodar no seu computador, copie `.env.example` para `.env.local` e preencha os mesmos valores.
