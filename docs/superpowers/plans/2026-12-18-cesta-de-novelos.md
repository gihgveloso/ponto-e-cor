# Cesta de Novelos: plano de implementação

> **Para quem executa:** use superpowers:executing-plans (ou subagent-driven-development) tarefa por tarefa. Passos com `- [ ]`. A fase 1 está detalhada passo a passo. As fases 2 a 5 estão no nível de tarefa, com interfaces e testes, e cada uma recebe o detalhamento passo a passo só quando a fase anterior for aprovada rodando.

**Objetivo:** um PWA de crochê, em português do Brasil, onde cada pessoa guarda as linhas como novelos, cadastra linhas por foto, monta paletas por regras de cor e arquiva projetos que descontam linha da cesta.

**Arquitetura:** uma SPA em Vite, React e TypeScript, publicada na Vercel a partir do GitHub, com funções serverless em `api/` (mesmo formato do Pantry Pop). O navegador fala direto com o Supabase (auth, Postgres com RLS e storage privado). A chave do Gemini existe só nas funções `api/`. Toda a matemática de cor (cor dominante, famílias, paletas, distância) roda no aparelho, em OKLab/OKLCH.

**Stack:** Vite 5, React 18, TypeScript 5, `@supabase/supabase-js` 2, `culori` (OKLCH), `vite-plugin-pwa`, `@fontsource/quicksand`, `@fontsource/nunito`, `@fontsource/space-mono`, Vitest com Testing Library e jsdom, Playwright para o fluxo de ponta a ponta com Supabase e Gemini simulados.

**Especificação:** `docs/PRD.md` (fonte da verdade) e `docs/design.md`, com as decisões abaixo, tomadas pela laura em 18/12/2026, valendo por cima do PRD onde ele diverge.

## Decisões que mudam ou completam o PRD

| Tema | Decisão | Quem decidiu |
| --- | --- | --- |
| Cor no cadastro por foto (muda RF-F3) | A IA lê marca, nome da cor e código. Se esse par marca e código já está no catálogo compartilhado, a cor vem de lá. Se não está, a cor é calculada dos pixels do novelo na foto. Nos dois casos a pessoa confere e pode ajustar. A IA nunca diz a cor | laura |
| Catálogo de cores compartilhado (novo) | Uma tabela marca + código → cor, visível a todas as contas. Guarda a primeira cor confirmada por alguém. Quando a linha entra na cesta de uma pessoa, a cor é copiada para a linha dela, e mudanças depois não alteram o catálogo | laura (a regra da "primeira confirmada" é proposta do Claude) |
| Login por email (fecha RF-A2) | Cadastro aberto com email e senha, entrada imediata, sem confirmar email. Esqueci a senha: código de 6 dígitos por email, digitado no app | laura |
| Login Google (muda a arquitetura do PRD) | Cliente OAuth publicado em produção, só com escopos `openid`, `email` e `profile`, sem lista de testadores | laura |
| Público (muda o não objetivo) | Qualquer pessoa com o endereço pode criar conta | laura |
| Contas e serviços | A laura cria o repositório no GitHub. O Claude cria o projeto na Vercel e faz o deploy. Supabase, OAuth do Google e GEMINI_API_KEY são configurados juntos | laura |
| Limite de leituras | 20 por conta por dia (RF-F9) e um teto global de 300 por dia para o app inteiro, por causa do cadastro aberto | Claude, ajustável por variável de ambiente |
| Método da cor dominante | k-means em OKLab dentro da caixa do novelo devolvida pela IA, ou um toque na foto | Claude |
| Desconto do consumo (fase 3) | Pergunta para a laura no começo da fase 3 | em aberto |

## Restrições globais

- Todo texto de interface em pt-BR, num único arquivo `src/textos.ts`, nunca espalhado nos componentes.
- Cada linha da cesta é desenhada como novelo (A01, ou A02 quando a quantidade é menor que 1), pintado na cor da linha. Flores só como enfeite e como marcador de cor nas paletas.
- Paletas por regras de cor em OKLCH, sem IA. Sugestões são cores com nome aproximado, nunca marca ou produto.
- Quantidade sempre em novelos, `numeric(6,2)`, aceita frações, nunca negativa.
- Nada é salvo do cadastro por foto sem a tela de conferência.
- A GEMINI_API_KEY e a SUPABASE_SERVICE_ROLE_KEY nunca têm prefixo `VITE_`, e o build falha se alguém tentar (como no Pantry Pop).
- Fotos reduzidas no aparelho para lado maior de 1600 px, JPEG qualidade 0,85, antes de qualquer envio.
- Cores: fundo `#FFF7E6`, cartão `#FFFDF5`, texto `#4A3426`, texto secundário `#7A6355`, ação `#6CA24A`, destaque `#F4C542`, quente `#F28C38`, rosa `#F7B7C4`, sálvia `#C7DDAE`, divisor `#E8DCC0`.
- Fontes: Quicksand nos títulos, Nunito no texto, Space Mono em rótulos e códigos.
- Botões em pílula, cartões com raio entre 14 e 22 px, contorno marrom fino, alvos de toque de pelo menos 44 px.
- Assets em `public/assets/` com os nomes da tabela da Tarefa 1.3. Placeholders têm o mesmo nome e tamanho.
- Commits pequenos, mensagens em português.

## Pontos de atenção na revisão

1. **Foto de rótulo sem novelo.** A IA não devolve caixa do novelo. Esperado: a conferência abre com a cor vazia e pede um toque na foto ou a escolha manual, e Salvar fica desabilitado até existir cor. Teste na Tarefa 1.10.
2. **Foto do iPhone em HEIC ou girada.** Esperado: a redução usa `createImageBitmap` com `imageOrientation: 'from-image'` e sempre gera JPEG. Teste na Tarefa 1.8.
3. **Marca e código escritos de jeitos diferentes** ("Círculo" e "CIRCULO", "8001" e "08001"). Esperado: o catálogo casa os dois. Teste na Tarefa 1.7 (`normalizarChave`).
4. **Limite atingido no meio do uso.** Esperado: a função responde 429 com motivo `limite-conta` ou `limite-app`, e o app abre o formulário manual com a foto anexada e um aviso. Testes nas Tarefas 1.9 e 1.10.
5. **Quantidade digitada com vírgula** ("1,5"). Esperado: vira 1.5, e valores negativos ou acima de 9999 são recusados. Teste na Tarefa 1.6.

## Estrutura de arquivos

```
api/ler-rotulo.ts            função Vercel: auth, limite, Gemini
api/excluir-conta.ts         função Vercel: apaga fotos e usuário
server/gemini.ts             chamada e limpeza da resposta do Gemini (testável sem Vercel)
server/auth.ts               valida o JWT do Supabase
supabase/migrations/*.sql    tabelas, RLS, bucket e funções
src/main.tsx, src/App.tsx    entrada, rotas por hash, barra de abas
src/textos.ts                todo texto da interface
src/tema.css                 tokens de cor, fontes, componentes base
src/supabase.ts              cliente do Supabase
src/auth/                    Entrada, EsqueciSenha, useSessao
src/cor/                     oklab.ts, dominante.ts, familias.ts, nomes.ts (e paletas.ts na fase 2)
src/cesta/                   Cesta, Novelo, DetalheLinha, FormLinha, linhas.ts (acesso a dados)
src/foto/                    reduzir.ts, NovaLinhaFoto, Conferencia, catalogo.ts
src/ui/                      Botao, Chip, Cartao, CampoQuantidade, AbaEmBreve
public/assets/               A01 a A17 (placeholders até chegarem os finais)
scripts/gerar-placeholders.mjs
tests/                       testes Vitest espelhando src/ e server/; tests/e2e para Playwright
```

---

# Fase 1: Base

**Pronta quando:** a laura cadastra 10 linhas reais pelo app publicado e aceita a cor de pelo menos 6 sem ajuste.

### Tarefa 1.1: Projeto, deploy e guarda da chave

**Arquivos:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `vercel.json`, `.env.example`, `.gitignore`, `README.md`, `tests/seguranca-env.test.ts`

- [ ] Criar o projeto Vite React TS no repositório da laura e instalar as dependências da stack.
- [ ] Escrever `tests/seguranca-env.test.ts`: falha se algum arquivo em `src/` contiver `GEMINI_API_KEY` ou `SERVICE_ROLE`, e se `vite.config.ts` aceitar uma variável `VITE_GEMINI*`.
- [ ] Rodar `npx vitest run tests/seguranca-env.test.ts` e ver o teste falhar.
- [ ] Copiar do Pantry Pop a checagem de build que recusa `VITE_` em chaves secretas, e o `vercel.json` de cabeçalhos com estes ajustes: `connect-src 'self' https://*.supabase.co`, `img-src 'self' data: blob: https://*.supabase.co`, `Permissions-Policy: camera=(self)`.
- [ ] Rodar o teste e ver passar. Rodar `npm run build` e ver passar.
- [ ] Commit "cria projeto vite com proteção das chaves".
- [ ] Criar o projeto na Vercel ligado ao repositório, publicar e conferir que a URL abre.

### Tarefa 1.2: Tema visual e casca do app

**Arquivos:** `src/tema.css`, `src/textos.ts`, `src/App.tsx`, `src/rotas.ts`, `src/ui/*`, `tests/rotas.test.ts`, `tests/ui/AbaEmBreve.test.tsx`

**Produz:** `type Rota = { tela: 'entrada' } | { tela: 'cesta' } | { tela: 'linha'; id: string } | { tela: 'nova-linha' } | { tela: 'nova-foto' } | { tela: 'paletas' } | { tela: 'projetos' } | { tela: 'conta' }`, `lerRota(hash: string): Rota`, `irPara(r: Rota): void`, `T` (objeto de textos).

- [ ] Teste `lerRota`: `'#linha-abc'` → `{tela:'linha', id:'abc'}`, `''` → `{tela:'cesta'}`, `'#xyz'` → `{tela:'cesta'}`.
- [ ] Teste `AbaEmBreve`: renderiza `T.emBreve.paletas` e a imagem `a07b-icone-paletas.png`.
- [ ] Rodar e ver falhar. Implementar rotas por hash (como no Pantry Pop), tokens de cor, fontes e componentes base. Barra de baixo com Cesta, Paletas e Projetos, com Paletas e Projetos mostrando "em breve".
- [ ] Rodar e ver passar. Commit "adiciona tema e barra de abas".

### Tarefa 1.3: Placeholders dos assets

**Arquivos:** `scripts/gerar-placeholders.mjs`, `public/assets/*`, `tests/assets.test.ts`

Nomes e tamanhos (versão `-2x` com o dobro do tamanho para A01, A02, A07, A10, A13):

| ID | Arquivo | Tamanho |
| --- | --- | --- |
| A01 | a01-novelo-inteiro.png | 512 |
| A02 | a02-novelo-metade.png | 512 |
| A03 | a03-cartela-flores.png | 2048 |
| A04 | a04-gato-cesta.png | 1024 |
| A05 | a05-cesta-vazia.png | 1024 |
| A06 | a06-cesta-tres-novelos.png | 512 |
| A07a/b/c | a07a-icone-cesta.png, a07b-icone-paletas.png, a07c-icone-projetos.png | 256 |
| A08 | a08-gatinho-novelo.png | 1024 |
| A09 | a09-paleta-flor.png | 1024 |
| A10 | a10-novelo-tracejado.png | 256 |
| A11 | a11-sacola-flor.png | 1024 |
| A12 | a12-moldura-gato.png | 1024 |
| A13a/b/c | a13a-icone-planejando.png, a13b-icone-fazendo.png, a13c-icone-pronta.png | 256 |
| A14 | a14-moldura-fotos.png | 1024 |
| A15 | a15-padrao-flores.png | 1024 |
| A16 | a16-quatro-gatos.png | 2048 |
| A17 | a17-icone-app.png | 1024, fundo #6CA24A |

- [ ] Teste `assets.test.ts`: para cada linha da tabela, o arquivo existe e tem a largura e a altura indicadas (lendo o cabeçalho PNG).
- [ ] Rodar e ver falhar. Escrever o script com `pngjs`: forma simples e o ID escrito, fundo transparente (A01 e A02 em cinza claro com sombreado, para o tingimento funcionar já com o placeholder).
- [ ] Rodar o script e o teste, e ver passar. Gerar ícones do PWA a partir de A17. Commit "adiciona placeholders dos assets".

### Tarefa 1.4: Banco, regras de acesso e storage

**Arquivos:** `supabase/migrations/0001_base.sql`, `scripts/conferir-rls.ts`, `docs/supabase.md` (roteiro de configuração para a laura)

Tabelas (todas com `user_id uuid references auth.users on delete cascade default auth.uid()`, exceto o catálogo e o teto global):
- `linhas`: `id uuid pk`, `nome text not null`, `marca text`, `codigo text`, `cor_hex text not null check (cor_hex ~ '^#[0-9a-f]{6}$')`, `cor_l real`, `cor_c real`, `cor_h real`, `fibra text`, `espessura text`, `metragem_m numeric(7,1)`, `quantidade numeric(6,2) not null default 1 check (quantidade >= 0)`, `favorita bool default false`, `foto_path text`, `origem text check (origem in ('manual','foto','foto-multipla'))`, `criada_em timestamptz default now()`.
- `catalogo_cores`: `chave text pk` (marca e código normalizados), `marca text`, `codigo text`, `nome_cor text`, `cor_hex text`, `criada_por uuid references auth.users on delete set null`, `criada_em timestamptz`.
- `uso_leitura`: `user_id`, `dia date`, `contagem int`, pk (`user_id`, `dia`).
- `uso_leitura_app`: `dia date pk`, `contagem int`.
- Função `consumir_leitura(p_user uuid, limite_conta int, limite_app int) returns text` (`security definer`, só chamada pela service role): devolve `'ok'`, `'limite-conta'` ou `'limite-app'` e incrementa os dois contadores numa transação.
- RLS: `linhas` e `uso_leitura` com select, insert, update e delete só onde `user_id = auth.uid()`. `catalogo_cores` com select para `authenticated`, insert com `criada_por = auth.uid()` e `on conflict do nothing`, sem update nem delete. `uso_leitura_app` sem acesso pelo navegador.
- Bucket `fotos` privado, com políticas de leitura e escrita só em `{auth.uid()}/...`.

- [ ] Escrever `scripts/conferir-rls.ts`: cria duas contas de teste no projeto Supabase, a conta A insere uma linha e uma foto, e o script afirma que a conta B não lê, não altera e não apaga a linha nem a foto de A, que B lê o catálogo e não consegue alterar uma entrada de A, e que o navegador não consegue chamar `consumir_leitura`. Apaga as contas no fim.
- [ ] Rodar contra o Supabase da laura e ver falhar (tabelas inexistentes).
- [ ] Escrever a migração e aplicar. Rodar o script e ver passar.
- [ ] Escrever `docs/supabase.md` com os passos que a laura faz no painel: Email com "Confirm email" desligado, template de recuperação de senha mostrando `{{ .Token }}`, provedor Google com o cliente OAuth publicado em produção, só com escopos básicos, e URLs de redirecionamento da Vercel.
- [ ] Commit "cria tabelas, regras de acesso e bucket de fotos".

### Tarefa 1.5: Entrada, cadastro e conta

**Arquivos:** `src/supabase.ts`, `src/auth/useSessao.ts`, `src/auth/Entrada.tsx`, `src/auth/EsqueciSenha.tsx`, `src/auth/Conta.tsx`, `tests/auth/*.test.tsx`, `api/excluir-conta.ts`, `server/auth.ts`, `tests/server/excluir-conta.test.ts`

**Produz:** `useSessao(): { usuario: User | null; carregando: boolean }`, `usuarioDoPedido(req): Promise<{ id: string } | null>` em `server/auth.ts`.

- [ ] Testes de `Entrada` com o cliente Supabase simulado: "Entrar com Google" chama `signInWithOAuth({ provider: 'google' })`; "Criar conta" com email e senha chama `signUp`; senha com menos de 8 caracteres mostra `T.auth.senhaCurta` e não chama nada; erro de credencial mostra `T.auth.erroEntrar`.
- [ ] Teste de `EsqueciSenha`: envia `resetPasswordForEmail`, depois `verifyOtp({ email, token, type: 'recovery' })` com o código de 6 dígitos, depois `updateUser({ password })`.
- [ ] Teste de `api/excluir-conta`: sem token responde 401; com token válido apaga os objetos em `fotos/{id}/` e chama `auth.admin.deleteUser(id)`, nessa ordem; responde 200.
- [ ] Rodar e ver falhar. Implementar a tela de entrada com A04, a recuperação de senha, a tela de conta com Sair e Excluir conta (com confirmação digitando "excluir"), e a função de exclusão com a service role.
- [ ] Rodar e ver passar. Commit "adiciona entrada por email e google e exclusão de conta".

### Tarefa 1.6: Cesta e cadastro manual

**Arquivos:** `src/cor/oklab.ts`, `src/cor/familias.ts`, `src/cesta/linhas.ts`, `src/cesta/Novelo.tsx`, `src/cesta/Cesta.tsx`, `src/cesta/FormLinha.tsx`, `src/cesta/DetalheLinha.tsx`, `src/ui/CampoQuantidade.tsx`, testes correspondentes

**Produz:**
- `hexParaOklch(hex: string): { l: number; c: number; h: number }`, `oklchParaHex(o): string` (com `culori`, cortando para a gama sRGB).
- `type Familia = 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul' | 'roxo' | 'rosa' | 'marrom' | 'neutro'` e `familiaDaCor(hex: string): Familia`.
- `type Linha` espelhando a tabela; `listarLinhas()`, `criarLinha(d: NovaLinha)`, `atualizarLinha(id, d: Partial<NovaLinha>)`, `excluirLinha(id)` (apaga também a foto).
- `<Novelo cor: string; quantidade: number; tamanho?: number />`.
- `lerQuantidade(texto: string): number | null`.

Regra de famílias (OKLCH): `c < 0.04` → neutro; `l < 0.55 e h entre 20 e 90 e c < 0.13` → marrom; senão pelo matiz: [0,20) e [345,360) vermelho, [20,65) laranja, [65,110) amarelo, [110,190) verde, [190,270) azul, [270,320) roxo, [320,345) rosa; e vermelho com `l > 0.75` vira rosa.

- [ ] Testes: `familiaDaCor('#6CA24A') === 'verde'`, `'#F4C542'` amarelo, `'#F7B7C4'` rosa, `'#8B5A2B'` marrom, `'#E8DCC0'` neutro, `'#2F5DA8'` azul. `hexParaOklch` e `oklchParaHex` voltam ao mesmo hex.
- [ ] Testes de `lerQuantidade`: `'1,5'` → 1.5, `'2'` → 2, `'-1'` → null, `'10000'` → null, `'abc'` → null.
- [ ] Teste de `Novelo`: usa A02 quando `quantidade < 1` e A01 nos outros casos, com a cor aplicada (máscara com a imagem e `mix-blend-mode: multiply`).
- [ ] Testes de `Cesta` com dados simulados: lista cada linha como `Novelo` com nome; a busca por "mel" filtra pelo nome; os chips de família, marca e favoritas filtram; a cesta vazia mostra A05 e `T.cesta.vazia`; os botões "Fotografar novelo" e "Cadastrar à mão" estão visíveis.
- [ ] Testes de `DetalheLinha`: + e − mudam a quantidade em 0,5; o campo aceita digitação direta; excluir pede confirmação.
- [ ] Rodar e ver falhar. Implementar, seguindo o mockup aprovado da cesta.
- [ ] Rodar e ver passar. Commit "adiciona cesta, novelos e cadastro manual".

### Tarefa 1.7: Cor dominante e catálogo

**Arquivos:** `src/cor/dominante.ts`, `src/foto/catalogo.ts`, `tests/cor/dominante.test.ts`, `tests/foto/catalogo.test.ts`

**Produz:**
- `type Caixa = { x: number; y: number; w: number; h: number }` (em fração de 0 a 1).
- `corDominante(img: ImageData, caixa?: Caixa): string` (hex).
- `corNoPonto(img: ImageData, x: number, y: number, raio?: number): string`.
- `normalizarChave(marca: string, codigo: string): string`.
- `buscarNoCatalogo(marca, codigo): Promise<{ cor_hex: string; nome_cor: string | null } | null>`, `registrarNoCatalogo(e): Promise<void>` (ignora conflito).

Algoritmo da cor dominante: usar só o miolo da caixa (80% central); amostrar até 4096 pixels; descartar pixels quase brancos (`l > 0.95`) e quase pretos (`l < 0.08`); k-means com k = 4 em OKLab, 10 iterações, sementes fixas para dar sempre o mesmo resultado; devolver o centro do maior grupo. `corNoPonto` faz a média em OKLab num raio de 12 px.

`normalizarChave`: minúsculas, sem acentos, só letras e números, zeros à esquerda removidos do código, unidos por `|`.

- [ ] Testes: imagem sintética 100×100 toda `#6CA24A` → resultado a menos de ΔE OK 0,02; 70% verde e 30% branco → verde; caixa cobrindo só a metade vermelha de uma imagem metade vermelha e metade azul → vermelho; `corNoPonto` no centro de um quadrado laranja → laranja.
- [ ] Testes: `normalizarChave('Círculo', '08001') === normalizarChave('CIRCULO', '8001')`.
- [ ] Rodar e ver falhar. Implementar. Rodar e ver passar. Commit "calcula a cor dominante e consulta o catálogo".

### Tarefa 1.8: Redução da foto e envio

**Arquivos:** `src/foto/reduzir.ts`, `tests/foto/reduzir.test.ts`

**Produz:** `reduzirFoto(arquivo: File, ladoMaior = 1600): Promise<{ blob: Blob; largura: number; altura: number; imageData: ImageData }>`, `enviarFoto(userId: string, blob: Blob): Promise<string>` (devolve o caminho `{userId}/{uuid}.jpg`).

- [ ] Testes (com `createImageBitmap` simulado): 4000×3000 vira 1600×1200; 800×600 continua 800×600; o resultado é `image/jpeg`; `createImageBitmap` é chamado com `imageOrientation: 'from-image'`.
- [ ] Rodar e ver falhar. Implementar com canvas. Rodar e ver passar. Commit "reduz a foto antes do envio".

### Tarefa 1.9: Função de leitura do rótulo

**Arquivos:** `api/ler-rotulo.ts`, `server/gemini.ts`, `tests/server/ler-rotulo.test.ts`, `tests/server/gemini.test.ts`

**Consome:** `usuarioDoPedido` (1.5), `consumir_leitura` (1.4).

**Produz:** `POST /api/ler-rotulo` com corpo `{ imagem: string }` (data URL JPEG) e resposta `{ itens: ItemLido[] }`, sendo `ItemLido = { marca: string | null; nomeCor: string | null; codigo: string | null; fibra: string | null; metragemM: number | null; caixaNovelo: Caixa | null }`. Erros: 401 sem login, 413 acima de 2 MB, 415 se não for JPEG, 429 `{ motivo: 'limite-conta' | 'limite-app' }`, 502 `{ motivo: 'falha-leitura' }`.

O prompt (montado só no servidor) pede JSON com esses campos, `null` para o que não estiver legível, e a caixa do novelo em `box_2d` normalizado de 0 a 1000. Nunca pede a cor. A fase 1 usa só o primeiro item. A lista já existe para a fase 4.

- [ ] Testes de `limparResposta` em `server/gemini.ts`: campos fora da lista somem; textos cortados em 80 caracteres; `box_2d` [100,200,500,600] vira `{x:0.2,y:0.1,w:0.4,h:0.4}`; caixa inválida vira `null`; JSON dentro de cerca de código é aceito.
- [ ] Testes do handler com Gemini e Supabase simulados: cada código de erro acima; `consumir_leitura` chamado com 20 e 300 lidos de `LIMITE_DIARIO_CONTA` e `LIMITE_DIARIO_APP`; a chave enviada no cabeçalho `x-goog-api-key` e nunca na URL; os registros de erro não incluem a imagem.
- [ ] Rodar e ver falhar. Implementar, reaproveitando a estrutura de `server/recipes.ts` do Pantry Pop (modelo em `GEMINI_MODEL`, padrão `gemini-3.5-flash-lite`, timeout de 25 s, uma nova tentativa se vier JSON quebrado).
- [ ] Rodar e ver passar. Commit "adiciona a função de leitura do rótulo".

### Tarefa 1.10: Cadastro por foto e conferência

**Arquivos:** `src/foto/NovaLinhaFoto.tsx`, `src/foto/Conferencia.tsx`, `src/foto/AjusteCor.tsx`, `tests/foto/*.test.tsx`, `tests/e2e/cadastro-foto.spec.ts`

**Consome:** 1.6, 1.7, 1.8, 1.9.

Fluxo: escolher ou tirar a foto (`<input type="file" accept="image/*" capture="environment">`). Antes do primeiro envio, um aviso explica que a foto vai para um serviço de IA só para ler o rótulo, e fica guardado que foi aceito. Depois vêm a redução da foto, a tela de leitura com A08, a chamada a `/api/ler-rotulo` e a busca no catálogo. A cor sai do catálogo, ou de `corDominante` com a caixa devolvida, ou fica vazia. Então abre a conferência.

A conferência é desenhada como uma lista de itens (na fase 1 sempre um só) e mostra a foto, os campos lidos editáveis, o novelo na cor encontrada, a origem da cor ("do catálogo" ou "da foto"), os controles de tom (matiz ±30°) e de brilho (L ±0,2) em OKLCH, a opção de tocar na foto para escolher a cor, e os botões Descartar e Salvar.

- [ ] Testes: arrastar o controle de brilho muda a cor do `Novelo` na hora, e Salvar grava a cor ajustada (critério do PRD). Sem cor, Salvar fica desabilitado e aparece `T.foto.toqueParaCor`. Resposta 429 abre `FormLinha` com a foto anexada e o aviso `T.foto.limite`. Resposta 502 abre `FormLinha` com a foto anexada (RF-F6). Cor vinda do catálogo mostra "do catálogo". Ao salvar com marca e código preenchidos e sem entrada no catálogo, chama `registrarNoCatalogo` com a cor confirmada. Nada é gravado antes de Salvar.
- [ ] Teste de ponta a ponta no Playwright (rotas de Supabase e de `/api/ler-rotulo` simuladas): foto → leitura → conferência → ajuste → salvar → o novelo aparece na cesta na cor ajustada.
- [ ] Rodar e ver falhar. Implementar, seguindo o mockup aprovado do cadastro por foto.
- [ ] Rodar e ver passar. Commit "adiciona cadastro por foto com conferência".

### Tarefa 1.11: PWA e entrega da fase

- [ ] Configurar `vite-plugin-pwa`: manifest com nome "Cesta de Novelos", `theme_color #6CA24A`, `background_color #FFF7E6`, ícones a partir de A17. Service worker só para o cache dos arquivos do app, sem modo offline de dados.
- [ ] Rodar a suíte inteira (`npx vitest run` e `npx playwright test --trace off`) e o build.
- [ ] Publicar na Vercel com as variáveis configuradas. Conferir no celular: instalar na tela inicial, entrar com Google, entrar com email, cadastrar por foto e excluir uma conta de teste.
- [ ] Commit "configura o pwa". Mandar a URL para a laura e parar até ela aprovar a fase.

---

# Fase 2: Paletas

**Pronta quando:** uma paleta salva usa linhas reais da cesta e mostra pelo menos uma cor que falta.

- **2.1 Motor de paletas** (`src/cor/paletas.ts`). `gerarPaleta(base: Oklch[], tipo: 'analoga' | 'complementar' | 'triade' | 'monocromatica'): Oklch[]`. Análoga: matiz ±30°. Complementar: +180° e um tom intermediário. Tríade: +120° e +240°. Monocromática: L em 0,35, 0,5, 0,65, 0,8 com a mesma croma. Tudo cortado para a gama sRGB. Testes com matizes exatos e o mesmo resultado em duas chamadas.
- **2.2 Linha mais próxima e falta** (`maisProxima(cor, linhas): { linha: Linha; distancia: number } | null`). A distância é ΔE OK. A cor conta como "tenho" se ΔE ≤ 0,08 e como "falta" acima disso (o limiar fica numa constante, para ajustar depois de testar com a cesta real). `nomeAproximado(hex): string` usa uma tabela própria de uns 40 nomes de cor em português ("verde-musgo", "terracota" e outros), nunca nomes de marca. Testes.
- **2.3 Tabelas** `paletas`, `itens_paleta` e `desejos`, com RLS por conta, seguindo o modelo do PRD. Ampliar `scripts/conferir-rls.ts`.
- **2.4 Telas** Paletas (cartões, estado vazio A09) e Paleta (ponto de partida com uma ou mais linhas da cesta ou uma cor livre, conforme RF-P1; cores como flores de A03, marca de tenho ou falta com A10, prévia em listras com proporção ajustável, nomear, salvar, editar, excluir, botão "Começar projeto" desabilitado até a fase 3). A aba Paletas deixa de ser "em breve".
- **2.5 Lista de desejos** (RF-L1, RF-P5). Enviar uma cor que falta, remover, estado vazio A11. Uma linha que chega a 0 na cesta entra na lista. Testes, incluindo o de ponta a ponta "criar paleta, enviar falta para a lista, remover".

# Fase 3: Projetos

**Pronta quando:** um projeto registrado desconta a linha usada, e a correção manual funciona.

**Pergunta para a laura antes de começar:** em que momento o consumo é descontado (ao salvar o consumo, ao passar para "fazendo" ou ao marcar "pronta").

- **3.1 Tabelas** `projetos` e `consumos` (`projeto_id`, `linha_id`, `quantidade`, `aplicado numeric(6,2) default 0`). Função `aplicar_consumo(projeto_id)` em SQL, que aplica numa transação só a diferença `quantidade − aplicado` em cada linha e atualiza `aplicado`. Testes de SQL pelo script de RLS: aplicar 1,5, editar para 1, a cesta devolve 0,5.
- **3.2 Ficha de projeto** (RF-J1 e RF-J2). Foto com moldura A14, situação com A13a/b/c, paleta opcional, linhas usadas, ponto ou receita, agulha, medidas e notas.
- **3.3 Conferência do desconto** (RF-J4 e RF-J5). Uma tela lista "linha: tinha X, fica Y" antes de aplicar. Não deixa a quantidade ficar negativa sem aviso. Correção direta na cesta (RF-J6), que já existe desde a 1.6.
- **3.4 Acervo** (RF-G1 e RF-G2). Galeria com filtro por família de cor (vinda das linhas usadas) e por situação, estado vazio A12. "Começar projeto" a partir da paleta passa a funcionar.

# Fase 4: Várias linhas por foto

**Pronta quando:** uma foto com 3 novelos gera 3 itens para conferir.

- **4.1** O prompt de `/api/ler-rotulo` passa a pedir todos os novelos, cada um com sua caixa. O limite conta `max(1, número de itens)` leituras (PRD). Testes do handler com 3 itens.
- **4.2** A conferência mostra vários itens, e cada um tem cor própria (catálogo ou `corDominante` na caixa dele), além de Descartar, Juntar (escolhe qual cor e quais campos ficam), Separar (duplica o item para a pessoa ajustar) e Salvar tudo (RF-F7 e RF-F8). `origem = 'foto-multipla'`.
- **4.3** Teste de ponta a ponta com uma resposta simulada de 3 novelos.

# Fase 5: Acabamento

**Pronta quando:** pessoas próximas usam por uma semana sem travar.

- **5.1** Alertas de linha acabando (RF-C5). Um selo no novelo quando a quantidade fica abaixo de 0,5 ou chega a 0, e o zerado entra na lista de desejos (ligação com 2.5).
- **5.2** Fundo com A15, gatos de A16 nas mensagens e confirmações, e animações leves que respeitam `prefers-reduced-motion`.
- **5.3** Revisão dos textos em `src/textos.ts` com a laura, troca dos placeholders pelos assets finais, conferência de A17 em 48 px.
- **5.4** Registro de erros de leitura e de uso de IA por conta, sem conteúdo de foto. Medir a abertura da cesta com 200 linhas (meta de 2 s) e a leitura (meta de 15 s).
