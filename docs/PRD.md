# PRD do app de crochê

Dec 18, 2026 · @laura

## Visão geral

O app é um caderno digital de crochê, feito para guardar as linhas que a pessoa tem, montar paletas com elas e arquivar os projetos que já fez. Hoje a escolha de cores depende de olhar novelo por novelo, e o que foi feito fica espalhado em fotos soltas. O app junta as três coisas num lugar só, com uma aparência acolhedora e ilustrada.

O produto começa para a Giovanna e para pessoas próximas a ela, em português do Brasil, no celular. O nome do produto ainda está a definir.

A ideia principal é guardar as linhas e fazer paletas com elas. O cadastro por foto, a sugestão de cores que faltam e o acervo de projetos existem para tornar essa ideia fácil e agradável de usar.

## Objetivos, não objetivos e métricas

O app deve fazer a pessoa abrir a cesta em vez de revirar as linhas, e fazer cada projeto concluído virar um registro bonito. Para isso ele precisa cumprir os objetivos abaixo.

- Cadastrar uma linha por foto, com o app lendo o que estiver no rótulo e a pessoa confirmando tudo, principalmente a cor.
- Gerar paletas a partir das linhas da cesta e apontar a cor que falta para a paleta fechar.
- Guardar projetos com foto, paleta e consumo de linha.
- Manter a cesta atualizada sozinha quando um projeto usa linha, com correção fácil quando a conta estiver errada.
- Ter uma aparência acolhedora e desenhada à mão, fiel às referências visuais.

**Não objetivos.** O app não é loja nem marketplace e não compra linha. Não converte gráfico em receita. Não promete a cor oficial de uma marca, porque não há base de dados confiável para isso. Não tem login por SMS e não precisa funcionar sem internet. Não é aberto ao público geral nesta fase.

**Anti-objetivos.** O app falha, mesmo funcionando tecnicamente, se uma cor lida errado entrar na cesta sem a pessoa perceber e poder corrigir, se cadastrar uma linha der mais trabalho do que anotar à mão, se o consumo automático gerar números errados sem jeito fácil de consertar, ou se a interface parecer um software genérico.

| Métrica | Meta inicial |
| --- | --- |
| Tempo para cadastrar uma linha por foto, da câmera ao salvar | até 30 segundos |
| Linhas cadastradas em que a pessoa precisou corrigir a cor | menos de 40% |
| Paletas salvas por pessoa no primeiro mês | pelo menos 3 |
| Projetos arquivados por pessoa no primeiro mês | pelo menos 1 |

As metas são ponto de partida, a serem ajustadas depois do uso real por quem testar.

## Usuárias e cenários

O público é a Giovanna e pessoas próximas a ela, que crochetam por prazer e guardam linhas em casa. Cada pessoa tem uma conta própria e enxerga apenas os próprios dados. A interface é pensada para uso no celular, com uma mão só, muitas vezes com a linha ou a peça na outra.

| Cenário | O que a pessoa quer | Como o app ajuda |
| --- | --- | --- |
| Chegou linha nova em casa | Registrar sem digitar | Foto do novelo ou de vários novelos, leitura do rótulo e confirmação |
| Vai começar um projeto | Saber quais linhas combinam | Paleta gerada a partir da cesta, com a cor que falta marcada |
| Está na loja | Lembrar o que já tem | Cesta pesquisável por cor e a lista de desejos |
| Terminou uma peça | Guardar a peça e o que gastou | Ficha de projeto com foto, paleta e consumo, que atualiza a cesta |
| Meses depois | Lembrar como fez | Acervo em galeria, com a paleta, o ponto e as notas |

## Escopo e fases

A entrega acontece em cinco fases, e cada uma termina com algo que a Giovanna consegue usar de verdade. A fase 1 já inclui o tema visual e os assets básicos, para o app nascer com a cara certa.

| Fase | Entrega | Pronta quando |
| --- | --- | --- |
| 1. Base | Login por email e Google, cesta de linhas, cadastro manual, cadastro por foto de um novelo com leitura do rótulo, ajuste de cor, tema visual | A Giovanna cadastra 10 linhas reais e aceita a cor de pelo menos 6 sem ajuste |
| 2. Paletas | Gerador de paletas, cor que falta, lista de desejos, prévia em listras, salvar paleta | Uma paleta salva usa linhas reais da cesta e mostra pelo menos uma cor que falta |
| 3. Projetos | Ficha de projeto, consumo ligado à cesta com correção, acervo em galeria | Um projeto registrado desconta a linha usada e a correção manual funciona |
| 4. Várias linhas por foto | Separar novelos numa foto, conferir em lista, descartar e juntar itens | Uma foto com 3 novelos gera 3 itens para conferir |
| 5. Acabamento | Alertas de linha acabando, animações leves, revisão de textos e ilustrações | Pessoas próximas usam por uma semana sem travar |

**Fora do escopo agora.** Conversão de gráfico em receita, abertura ao público geral, versão em inglês, mascote e uso sem internet. Ficam registrados como ideias para depois.

## Requisitos funcionais

Os requisitos abaixo têm identificador para facilitar a conversa e o teste. A coluna Fase diz em qual entrega cada um entra.

### Conta (RF-A)

| ID | Requisito | Fase |
| --- | --- | --- |
| RF-A1 | Entrar com Google | 1 |
| RF-A2 | Entrar com email, por link enviado ao email ou por senha, a decidir na construção | 1 |
| RF-A3 | Sair da conta e excluir a conta com todos os dados e fotos | 1 |
| RF-A4 | Cada pessoa vê apenas os próprios dados | 1 |

### Cesta de linhas (RF-C)

| ID | Requisito | Fase |
| --- | --- | --- |
| RF-C1 | Listar as linhas, cada uma como um novelo ilustrado na cor dela | 1 |
| RF-C2 | Guardar por linha nome, marca, código, cor, fibra, espessura ou peso, metragem por novelo, quantidade em novelos (aceitando frações), foto e favorita | 1 |
| RF-C3 | Buscar por nome e filtrar por família de cor, marca e favoritas | 1 |
| RF-C4 | Editar e excluir qualquer linha, e ajustar a quantidade diretamente | 1 |
| RF-C5 | Avisar quando uma linha está acabando ou zerou | 5 |

### Cadastro por foto (RF-F)

| ID | Requisito | Fase |
| --- | --- | --- |
| RF-F1 | Fotografar ou escolher da galeria uma foto de um novelo, do rótulo, ou dos dois | 1 |
| RF-F2 | Ler do rótulo marca, nome da cor, código, fibra e metragem, preenchendo só o que for lido | 1 |
| RF-F3 | Calcular a cor a partir dos pixels do novelo, nunca do texto do rótulo | 1 |
| RF-F4 | Mostrar uma tela de conferência com tudo o que foi lido, a cor encontrada e um controle de tom e brilho | 1 |
| RF-F5 | Nunca salvar uma linha sem confirmação na tela de conferência | 1 |
| RF-F6 | Em caso de falha na leitura, abrir o formulário manual com a foto anexada | 1 |
| RF-F7 | Aceitar uma foto com vários novelos, separando cada um e mostrando uma linha de conferência por novelo | 4 |
| RF-F8 | Permitir descartar, juntar ou separar itens na conferência de vários novelos | 4 |
| RF-F9 | Limitar o número de leituras por IA por conta por dia | 1 |

### Paletas (RF-P)

| ID | Requisito | Fase |
| --- | --- | --- |
| RF-P1 | Escolher uma ou mais linhas da cesta, ou uma cor livre, como ponto de partida | 2 |
| RF-P2 | Propor combinações harmônicas (vizinhas, complementares, tríades e variações de uma cor) calculadas por regras de cor, sem IA | 2 |
| RF-P3 | Para cada cor da combinação, indicar a linha mais próxima da cesta | 2 |
| RF-P4 | Marcar como faltando a cor sem linha próxima, mostrando o valor da cor e um nome aproximado | 2 |
| RF-P5 | Enviar uma cor que falta para a lista de desejos | 2 |
| RF-P6 | Mostrar a paleta também como prévia em listras | 2 |
| RF-P7 | Nomear, salvar, editar e excluir paletas | 2 |
| RF-P8 | Nunca indicar marcas ou produtos específicos nas sugestões | 2 |

### Projetos (RF-J)

| ID | Requisito | Fase |
| --- | --- | --- |
| RF-J1 | Criar projeto com nome e situação (planejando, fazendo ou pronta) | 3 |
| RF-J2 | Guardar foto da peça, datas, paleta usada, ponto ou receita (link ou nota), tamanho de agulha, medidas finais e notas | 3 |
| RF-J3 | Registrar por linha a quantidade gasta no projeto | 3 |
| RF-J4 | Descontar da cesta o consumo registrado, mostrando uma tela de conferência antes de aplicar | 3 |
| RF-J5 | Recalcular só a diferença quando o consumo for editado depois | 3 |
| RF-J6 | Permitir corrigir a conta direto na cesta, sem mexer no projeto | 3 |

### Lista de desejos (RF-L) e acervo (RF-G)

| ID | Requisito | Fase |
| --- | --- | --- |
| RF-L1 | Reunir as cores que faltam em paletas e as linhas que zeraram, com opção de remover | 2 |
| RF-G1 | Mostrar os projetos como galeria de fotos | 3 |
| RF-G2 | Filtrar o acervo por cor e por situação | 3 |

## Fluxos e telas

O app tem três áreas na barra de baixo, que são Cesta, Paletas e Projetos. Os três mockups aprovados pela Giovanna (cesta, cadastro por foto e paleta) são a referência de layout. Nesses mockups, cada linha da cesta aparece como um novelo, e as flores servem só de enfeite. As marcas que aparecem neles são exemplos.

| Tela | Para que serve | Elementos principais |
| --- | --- | --- |
| Entrada | Entrar no app | Ilustração de boas-vindas, botão do Google, campo de email |
| Cesta | Ver e buscar as linhas | Cabeçalho com flor, busca, filtros em chips, lista de novelos, botão Fotografar novelo |
| Detalhe da linha | Ver e editar uma linha | Foto, novelo na cor, campos editáveis, quantidade, favorita |
| Nova linha | Cadastrar por foto | Foto, dados lidos, cor com ajuste de tom e brilho, botões Corrigir e Salvar |
| Conferência de várias linhas | Revisar uma foto com vários novelos | Lista com um item por novelo, descartar, juntar, salvar tudo |
| Paletas | Ver paletas salvas e criar uma nova | Cartões de paleta, botão de nova paleta |
| Paleta | Montar e salvar uma paleta | Cores como flores, marca de tenho ou falta, prévia em listras, Adicionar à lista de desejos, Começar projeto |
| Projetos | Ver o acervo | Galeria de fotos, filtros por cor e situação |
| Projeto | Ver e editar um projeto | Foto, situação, paleta, linhas usadas com quantidade, ponto, agulha, medidas, notas |
| Lista de desejos | Ver o que falta | Cores e linhas a comprar, com remoção |

O fluxo mais importante é o cadastro por foto.

1. A pessoa toca em Fotografar novelo e tira ou escolhe a foto.
2. O app mostra uma mensagem de leitura em andamento.
3. O app abre a tela de conferência com o que foi lido e a cor encontrada.
4. A pessoa ajusta a cor, corrige campos ou descarta o item.
5. A pessoa salva, e a linha aparece na cesta como um novelo na cor confirmada.
6. Se a leitura falhar, o app abre o formulário manual com a foto já anexada.

## Direção visual

O app deve parecer um caderno de crochê ilustrado, quente e um pouco brincalhão, com fundo creme, verde folha, amarelo e laranja, e desenhos feitos à mão de plantas, flores e gatos. A direção nasce das dez referências que a Giovanna enviou e combina três famílias.

- Cores de folhas e flores com ilustrações planas e alegres, na linha da marca Sealed Stories e do cartão de flores recortadas.
- Ilustrações de traço fino e cor suave, na linha dos desenhos de jardim com gatos, pássaros, livros e vasos.
- Interface aconchegante com cartões arredondados e um companheiro ilustrado, na linha do app com o sapinho.

### Cores

| Papel | Nome | Valor |
| --- | --- | --- |
| Fundo | Creme | #FFF7E6 |
| Cartão | Creme claro | #FFFDF5 |
| Texto principal | Marrom | #4A3426 |
| Texto secundário | Marrom suave | #7A6355 |
| Ação principal | Verde folha | #6CA24A |
| Destaque | Amarelo sol | #F4C542 |
| Destaque quente | Laranja calêndula | #F28C38 |
| Apoio rosado | Rosa blush | #F7B7C4 |
| Apoio verde | Verde sálvia | #C7DDAE |
| Linhas e divisores | Bege | #E8DCC0 |

### Tipografia

Os títulos usam uma fonte arredondada como a Quicksand, o texto usa uma fonte limpa como a Nunito, e pequenos detalhes, como rótulos e códigos de linha, podem usar uma serifada condensada ou uma monoespaçada, pela mistura de fontes que a Giovanna disse gostar. As três famílias são gratuitas no Google Fonts.

### Regras de uso

Cada linha da cesta é sempre um novelo na cor dela, nunca uma flor. Flores servem de enfeite, de marcador de cor nas paletas e de fundo decorativo. Botões são pílulas, cartões têm cantos de 14 a 22 pixels, e os contornos usam o marrom em traço fino. A voz dos textos é calorosa e curta, em português do Brasil, sem gritar. As ilustrações nunca devem copiar personagens ou obras existentes das referências, apenas a atmosfera delas.

## Assets para gerar no Higgsfield

São 21 assets ilustrados, em ordem de necessidade, e todos devem parecer desenhados pela mesma mão. A Giovanna gera as imagens, e esta seção dá a lista, os tamanhos e os prompts. Os prompts estão em inglês porque costumam funcionar melhor nos modelos de imagem.

### Como gerar com consistência

1. Gere primeiro o asset A01 com o bloco de estilo base abaixo, em várias versões, e escolha a que melhor representa a direção visual.
2. Use a versão escolhida como imagem de referência de estilo nos demais assets, sempre com o bloco de estilo base no começo do prompt.
3. Gere pelo menos quatro versões de cada asset e escolha uma.
4. Remova o fundo com a ferramenta de remover fundo do Higgsfield nos assets marcados como transparentes.
5. Exporte em PNG, e para ícones e novelos também em dobro de tamanho para telas de alta resolução.
6. Nomeie os arquivos com o ID e o nome, por exemplo a01-novelo-inteiro.png, usando só letras, números, hífen e ponto.

### Bloco de estilo base

Copie este bloco no começo de todo prompt.

```
Flat hand-drawn gouache illustration with soft crayon texture, cozy and whimsical, warm cream palette with leaf green, sunshine yellow, marigold orange, blush pink and sage green, thin imperfect brown outlines, gentle shapes, no text, no letters, no watermark, no 3D, no gradients, no existing characters or brands
```

### Lista de assets

| ID | Asset | Uso no app | Tamanho | Fundo | Fase |
| --- | --- | --- | --- | --- | --- |
| A01 | Novelo inteiro em tons de cinza claros | Cada linha da cesta, colorido pelo app | 512 por 512 | Transparente | 1 |
| A02 | Novelo pela metade | Linhas com quantidade fracionada | 512 por 512 | Transparente | 1 |
| A03 | Cartela de flores e folhas soltas | Enfeites e marcadores de cor | 2048 por 2048 | Transparente | 1 |
| A04 | Gato dentro de cesta de linhas | Tela de entrada | 1024 por 1024 | Transparente | 1 |
| A05 | Cesta de vime vazia | Estado vazio da cesta | 1024 por 1024 | Transparente | 1 |
| A06 | Cesta com três novelos | Cabeçalho e ícone da aba Cesta | 512 por 512 | Transparente | 1 |
| A07a | Ícone da aba Cesta | Barra de baixo | 256 por 256 | Transparente | 1 |
| A07b | Ícone da aba Paletas | Barra de baixo | 256 por 256 | Transparente | 1 |
| A07c | Ícone da aba Projetos | Barra de baixo | 256 por 256 | Transparente | 1 |
| A08 | Gatinho com novelo | Tela de leitura em andamento | 1024 por 1024 | Transparente | 1 |
| A17 | Ícone do app | Tela inicial do celular e aba do navegador | 1024 por 1024 | Verde folha | 1 |
| A09 | Paleta de pintura em forma de flor | Estado vazio de paletas | 1024 por 1024 | Transparente | 2 |
| A10 | Novelo tracejado com flor | Marca de cor que falta | 256 por 256 | Transparente | 2 |
| A11 | Sacola com flor e novelo | Estado vazio da lista de desejos | 1024 por 1024 | Transparente | 2 |
| A12 | Moldura vazia com gato dormindo | Estado vazio do acervo | 1024 por 1024 | Transparente | 3 |
| A13a | Ícone de projeto planejando | Situação do projeto | 256 por 256 | Transparente | 3 |
| A13b | Ícone de projeto fazendo | Situação do projeto | 256 por 256 | Transparente | 3 |
| A13c | Ícone de projeto pronta | Situação do projeto | 256 por 256 | Transparente | 3 |
| A14 | Moldura decorativa para fotos | Foto da peça no projeto | 1024 por 1024 | Transparente | 3 |
| A15 | Padrão repetível de flores e folhas | Fundo suave das telas | 1024 por 1024 | Creme, repetível | 5 |
| A16 | Quatro gatos em poses diferentes | Mensagens e confirmações | 2048 por 2048 | Transparente | 5 |

### Prompts por asset

Cada prompt vai depois do bloco de estilo base.

| ID | Prompt |
| --- | --- |
| A01 | a single round ball of yarn with visible wrapped strands and one loose thread tail, drawn only in light warm grey and white tones so it can be tinted later, soft shading, front view, centered |
| A02 | a half used ball of yarn, smaller and looser, with a long loose thread trailing, drawn only in light warm grey and white tones so it can be tinted later, front view, centered |
| A03 | a sticker sheet of six simple five petal flowers in yellow, pink, orange and sage green, plus four small leaves, evenly spaced, each separate |
| A04 | a calm tabby cat curled up inside a woven wicker basket full of colorful yarn balls, a potted leafy plant beside the basket, welcoming scene |
| A05 | an empty woven wicker basket with one small flower beside it and a loose strand of yarn on the floor, friendly empty state scene |
| A06 | a woven wicker basket holding three yarn balls in pink, green and yellow, simple icon style |
| A07a | a small woven wicker basket, simple icon, bold shapes |
| A07b | a small flower shaped paint palette with colored dots, simple icon, bold shapes |
| A07c | a small finished crocheted granny square with a tiny bow, simple icon, bold shapes |
| A08 | a kitten playfully batting a ball of yarn with a long unwinding thread, sense of motion, loading scene |
| A17 | app icon, a single yarn ball with a small yellow flower on top, centered on a leaf green rounded square, bold simple shapes |
| A09 | an artist paint palette shaped like a flower with five color dots in sage, blush, yellow, orange and green, empty state scene |
| A10 | a dashed outline of a yarn ball with a tiny flower in the middle, light and airy, simple icon |
| A11 | a small paper shopping bag with a flower and a ball of yarn peeking out, empty wish list scene |
| A12 | an empty picture frame leaning on a wall with a cat sleeping on the floor beside crochet hooks and a small plant, empty gallery scene |
| A13a | a small notebook with a pencil, simple icon, bold shapes |
| A13b | a crochet hook with a small ball of yarn and a started square, simple icon, bold shapes |
| A13c | a finished crocheted granny square with a little bow, simple icon, bold shapes |
| A14 | a decorative rounded photo frame with a thin hand drawn border and tiny flowers in the corners, empty center |
| A15 | seamless repeating tile pattern of tiny flowers, leaves and yarn balls on a cream background, very low contrast so text stays readable |
| A16 | a sticker pack of four calm cats in separate poses, one sleeping, one sitting, one stretching and one holding a yarn ball, original cats |

### Pontos de atenção

O novelo A01 deve ser realmente claro e sem cor, porque o app o pinta com a cor de cada linha. Se o resultado tiver cor forte, regere. Os gatos devem ser originais, sem se parecer com personagens ou mascotes conhecidos. O ícone A17 precisa funcionar bem pequeno, então confira em 48 pixels antes de aprovar.

## Modelo de dados

Todo dado pertence a uma conta, e as regras de acesso do banco impedem que uma conta leia ou altere dados de outra. Os nomes abaixo são conceituais, e quem constrói define os nomes finais.

| Entidade | Campos principais | Relações |
| --- | --- | --- |
| Conta | Identificador, email, nome opcional, data de criação | Dona de tudo abaixo |
| Linha | Nome, marca, código, cor em hexadecimal e em espaço perceptual, fibra, espessura ou peso, metragem por novelo, quantidade em novelos (decimal), favorita, foto, origem do cadastro (manual, foto, foto múltipla) | Pertence a uma conta |
| Paleta | Nome, data de criação, tipo de harmonia usada | Pertence a uma conta |
| Item de paleta | Posição, cor, proporção na prévia em listras, se falta ou não | Aponta para uma paleta e, quando existe, para uma linha |
| Projeto | Nome, situação, foto da peça, datas de início e fim, ponto ou receita, agulha, medidas finais, notas | Pertence a uma conta, aponta para uma paleta opcional |
| Consumo do projeto | Quantidade gasta em novelos | Liga um projeto a uma linha |
| Desejo | Cor, nome aproximado, motivo (veio de paleta ou linha zerada) | Pertence a uma conta, pode apontar para uma paleta ou linha |
| Uso de leitura | Data e contagem de leituras por IA | Pertence a uma conta, serve ao limite diário |

As fotos ficam em armazenamento privado, acessíveis só pela conta dona. Guardar a cor também em espaço perceptual evita recalcular a cada paleta. A quantidade de linha é sempre um número em novelos, e quando o consumo é editado o sistema guarda só o valor novo e aplica a diferença na linha.

## Arquitetura

O celular conversa direto com o Supabase para login, dados e fotos, e a chave do Gemini fica só numa função da Vercel.

*Diagram: A chave do Gemini fica só na função da Vercel, nunca no celular (arquitetura · 3 blocos e 1 serviço de IA)*

As escolhas abaixo são sugestões de quem escreveu o documento, e não decisões da Giovanna, exceto quando dito o contrário.

| Peça | Escolha | Observação |
| --- | --- | --- |
| Aplicativo | Site pensado para o celular, instalável na tela inicial (PWA), publicado na Vercel com deploy pelo GitHub | Mesma forma do Pantry Pop, outro app da Giovanna |
| Login, banco e fotos | Supabase | Login por email e Google, regras de acesso por conta, fotos em armazenamento privado |
| Leitura do rótulo | Gemini, chamado por uma função no servidor da Vercel | A chave já está configurada na Vercel, e a função confere o limite diário da conta antes de cada chamada |
| Cor dominante da foto | Cálculo no aparelho a partir dos pixels do novelo | Método a definir na construção |
| Cores e paletas | Cálculo no aparelho num espaço de cor perceptual (OKLCH) | Sem IA, sem custo por uso e com o mesmo resultado a cada vez |
| Login do Google | Modo de teste, com lista de contas autorizadas | Basta para pessoas próximas, e a verificação completa fica para uma eventual abertura ao público |

## Requisitos não funcionais, privacidade e custo

O app precisa ser rápido no celular, proteger as fotos e a chave da IA, e ter custo previsível para uso entre pessoas próximas. Os valores numéricos são metas iniciais, a serem ajustadas na construção.

| Tema | Requisito |
| --- | --- |
| Desempenho | A cesta abre em até 2 segundos com 200 linhas. A leitura de uma foto responde em até 15 segundos. As fotos são reduzidas no aparelho (lado maior de cerca de 1600 pixels) antes do envio, para economizar tempo e custo |
| Privacidade | As fotos ficam em armazenamento privado, acessíveis só pela conta dona. Excluir a conta apaga dados e fotos. Um aviso claro, antes do primeiro envio, explica que a foto é enviada a um serviço de IA só para ler o rótulo |
| Segurança | Regras de acesso por conta no banco. A chave do Gemini existe só no servidor. A função valida tipo e tamanho da imagem e limita a frequência de chamadas por conta |
| Custo | Os planos gratuitos do Supabase e da Vercel bastam para pessoas próximas. O custo do Gemini é o único variável, controlado por um limite diário de leituras por conta, sugerido em 20 por dia, em que uma foto com vários novelos conta mais de uma leitura |
| Acessibilidade | Contraste alto entre texto marrom e fundo creme, alvos de toque de pelo menos 44 pixels, e a cor nunca como única informação, já que toda linha tem nome |
| Compatibilidade | Safari no iPhone e Chrome no Android, em versões recentes, com a câmera aberta pelo navegador |
| Idioma | Português do Brasil, com textos separados do código para facilitar uma tradução futura |
| Observabilidade | Registro de erros de leitura e de uso de IA por conta, sem guardar o conteúdo das fotos nos registros |

## Riscos e decisões em aberto

O maior risco é a cor lida errada de uma foto, e por isso a confirmação e o ajuste fazem parte obrigatória do fluxo.

| Risco | Efeito | Como reduzir |
| --- | --- | --- |
| A cor muda com a luz da foto | Cor errada na cesta e nas paletas | Tela de conferência obrigatória, ajuste de tom e brilho, dica de tirar a foto com luz natural |
| A leitura do rótulo erra ou lê pela metade | Dados trocados ou vazios | Preencher só o que foi lido, tudo editável, formulário manual como saída |
| Foto com vários novelos separa mal | Itens juntos ou repetidos | Entregar depois do cadastro simples, com opção de juntar, separar e descartar |
| Custo da IA cresce | Gasto inesperado | Limite diário por conta, foto reduzida antes do envio, monitoramento |
| Consumo automático gera conta errada | Cesta desatualizada | Tela de conferência antes de aplicar e correção direta na cesta |
| A paleta sugere uma cor que ninguém encontra na loja | Frustração | Sugerir cor e nome aproximado, nunca produto |

**Decisões em aberto, para quem constrói.** Login por email, se por link ou por senha. Quando o desconto de consumo é aplicado, ao salvar o consumo, ao passar o projeto para fazendo ou ao marcá-lo como pronta, desde que seja sempre corrigível e claro. Método de cálculo da cor dominante da foto. Valor final do limite diário de leituras. Nomes finais de tabelas e campos.

**Decisões em aberto, da Giovanna.** Nome do produto. Se o app terá uma mascote, como o sapinho de uma das referências. Se haverá versão em inglês no futuro.

## Critérios de aceite e ordem de construção

O produto está pronto para as pessoas próximas quando os cenários abaixo funcionam de ponta a ponta num celular real.

| Cenário | Critério de aceite |
| --- | --- |
| Entrar | A pessoa entra com Google e com email, e só enxerga os próprios dados |
| Cadastrar por foto | Uma foto de novelo gera uma tela de conferência com a cor encontrada, e nada é salvo sem confirmação |
| Corrigir a cor | O ajuste de tom e brilho muda a cor do novelo na tela na hora, e a cor salva é a ajustada |
| Falha de leitura | Quando a leitura falha, o formulário manual abre com a foto anexada |
| Cesta | Cada linha aparece como novelo na cor dela, e a busca e os filtros funcionam |
| Paleta | Uma paleta salva usa linhas da cesta e marca como faltando a cor sem linha próxima |
| Lista de desejos | Uma cor que falta vai para a lista e pode ser removida |
| Projeto | Registrar consumo desconta da cesta após conferência, e editar o consumo ajusta só a diferença |
| Correção | A quantidade de uma linha pode ser corrigida direto na cesta |
| Várias linhas | Uma foto com vários novelos gera um item por novelo, com opção de descartar e juntar |
| Exclusão | Excluir a conta apaga dados e fotos |
| Limite | Ao passar do limite diário de leituras, o app avisa e oferece o cadastro manual |

A ordem sugerida de construção segue as fases do escopo.

1. Preparar o projeto, publicá-lo na Vercel e ligar o Supabase.
2. Implementar o login por email e Google e as regras de acesso por conta.
3. Implementar o tema visual e a cesta com cadastro manual, usando os assets da fase 1.
4. Implementar a função de leitura, o cadastro por foto de um novelo e a tela de conferência.
5. Implementar o gerador de paletas, a cor que falta e a lista de desejos.
6. Implementar projetos, consumo ligado à cesta e acervo.
7. Implementar várias linhas por foto.
8. Acabamento, alertas de linha acabando e revisão de textos e ilustrações.
