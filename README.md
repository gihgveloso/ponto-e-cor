# Ponto e Cor

Caderno de crochê no celular: guarde suas linhas como novelos, monte paletas com elas e arquive os projetos. PWA em React, com Supabase e leitura de rótulo pelo Gemini numa função da Vercel.

## Rodar

```bash
npm install
cp .env.example .env.local   # e preencha
npm run dev
npm test                     # testes
npm run build
```

## Documentos

- `docs/PRD.md`: requisitos (fonte da verdade)
- `docs/design.md`: design da fase de brainstorming
- `docs/superpowers/plans/`: plano de implementação por fase
- `docs/supabase.md`: como configurar o Supabase e o login do Google

## Segurança das chaves

`GEMINI_API_KEY` e `SUPABASE_SERVICE_ROLE_KEY` existem só nas funções de `api/`. O build para se alguma delas ganhar o prefixo `VITE_`.
