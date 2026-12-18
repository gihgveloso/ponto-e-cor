# Design do app de crochê (nome a definir)

## Intenção

A Giovanna crocheta e quer parar de escolher cores no escuro. Ela quer um cantinho aconchegante no celular onde ficam guardadas as linhas que ela tem, onde ela consegue montar paletas com essas linhas e onde ficam registrados os projetos que já fez. A ideia principal do app é guardar as linhas e fazer paletas com elas. O acervo de projetos e as sugestões de cores que ela não tem são o que completa essa ideia.

O motivo por trás, na leitura de quem escreveu este documento e ainda não confirmada por ela, é transformar o momento de começar um projeto, que hoje depende de olhar novelo por novelo, em algo rápido e bonito, e ao mesmo tempo ter um registro afetivo do que foi feito.

## Quem usa

Em primeiro lugar a própria Giovanna, e por enquanto também pessoas próximas a ela, confirmado por ela. Como há login por email e Google, o app é construído para várias contas, e cada pessoa enxerga apenas os próprios dados. Abrir para o público em geral não é objetivo agora. A construção não deve impedir isso no futuro, mas verificação do login do Google, política de privacidade e termos de uso ficam fora do escopo inicial, e o login do Google pode ficar em modo de teste com uma lista de contas autorizadas.

## Objetivos

Cadastrar uma linha tirando uma foto, com o app lendo nome, marca, código e o que mais aparecer no rótulo, e sempre deixando o usuário corrigir tudo, principalmente a cor. Gerar paletas a partir das linhas da cesta. Dizer qual cor falta para uma paleta ficar harmoniosa e permitir guardar essa cor numa lista de desejos. Guardar projetos com foto, paleta e consumo de linha. Manter a cesta atualizada sozinha quando um projeto usa linha, com a opção de corrigir quando a conta estiver errada. Ter uma aparência acolhedora, com ilustrações desenhadas à mão, na linha das referências que ela enviou.

## Não objetivos

Não é uma loja nem um marketplace, e não compra linha. Não converte gráfico em receita (a função do terceiro guia de referência, que ela achou legal como ideia mas que não entrou no pedido). Não promete devolver a cor oficial de uma marca, porque não existe uma base de dados confiável disso para usar. Não tem login por SMS, decisão dela. Não precisa funcionar sem internet.

## Anti-objetivos

O app falha, mesmo funcionando tecnicamente, se uma cor lida errado entrar na cesta sem que a pessoa perceba e consiga corrigir. Também falha se cadastrar uma linha der mais trabalho do que anotar à mão, se o consumo automático gerar números errados sem jeito fácil de consertar, ou se a interface parecer um software genérico e perder o clima aconchegante.

## Restrições e abordagem escolhida

Das três formas consideradas, a escolhida foi um app web pensado para o celular, publicado na Vercel com deploy a partir do GitHub, a mesma maneira do Pantry Pop, outro app dela. As outras duas foram um app nativo com Expo, que dá uma câmera melhor mas exige lojas e contas de desenvolvedor e reaproveita pouco do que ela já sabe, e um app web que guarda tudo só no aparelho, que é o mais simples mas não tem login nem acesso por vários aparelhos, o que contraria o pedido.

Escolhas de como construir, todas sugestões de quem escreveu e não decisões dela. Usar o Supabase para login por email e Google, banco de dados e armazenamento de fotos, porque cobre as três necessidades com plano gratuito. Usar o Gemini para ler o rótulo, porque ela já tem uma chave configurada na Vercel. A chamada ao Gemini acontece só no servidor, numa função da Vercel, nunca no navegador, para a chave não ficar exposta. O app pode ser instalado na tela inicial como PWA, e a câmera é a do navegador. As fotos ficam em armazenamento privado, acessíveis só pelo dono. O texto da interface é em português do Brasil.

## Telas e comportamento

### Entrada

Uma tela inicial de login com email e Google. Não há telefone. O login por email pode ser por link enviado ao email ou por senha, a decidir pelo construtor.

### Cesta de linhas

É uma lista onde cada linha aparece como um novelo desenhado na cor dela (decidido com a Giovanna, que não quer flores no lugar dos novelos nessa tela). Flores servem apenas de enfeite, por exemplo no cabeçalho. Cada linha tem nome, marca, código, cor, fibra, espessura ou peso, metragem por novelo, quantidade em novelos (aceitando frações, como meio novelo), foto e marcação de favorita. Dá para buscar e filtrar por nome, família de cor e marca. Há um botão grande para fotografar um novelo novo e uma opção de cadastro manual.

### Cadastro por foto

A Giovanna quer os dois jeitos de cadastrar. No primeiro, a pessoa fotografa um novelo, o rótulo ou os dois. No segundo, fotografa vários novelos de uma vez, e o app separa cada novelo na imagem, tenta ler o rótulo de cada um quando estiver visível e calcula a cor de cada novelo. Num novelo que apareça sem rótulo legível, o app guarda só a cor e deixa os outros campos em branco para a pessoa preencher.

Em ambos, o servidor envia a imagem ao Gemini, que devolve o que conseguir ler, como marca, nome da cor, código, fibra e metragem, e no caso de várias linhas devolve também a posição de cada novelo na foto. A cor é calculada a partir dos pixels do novelo, não do texto do rótulo. A tela seguinte mostra tudo o que foi lido, uma linha por novelo encontrado, com a cor encontrada ao lado de um controle simples para ajustar tom e brilho, e botões para corrigir, descartar um item e salvar. Todo campo pode ser editado, e a pessoa pode juntar ou separar novelos que o app tenha confundido. Se a leitura falhar, o usuário cai num formulário manual com a foto já anexada. Nunca se salva uma linha sem a pessoa ter visto e confirmado a tela de conferência.

A foto com vários novelos é o caso mais difícil, e o construtor pode entregá-lo depois do cadastro de um novelo por foto, desde que o desenho da tela de conferência já preveja uma lista de vários itens.

### Paletas

A pessoa escolhe uma ou mais linhas da cesta, ou uma cor livre, e o app propõe combinações harmônicas, como cores vizinhas, complementares, tríades e variações de uma só cor. As combinações são calculadas por regras de cor num espaço de cor perceptual, sem uso de IA, para ser rápido, de graça e repetível. Para cada cor da combinação, o app procura a linha mais próxima na cesta. Quando nenhuma linha serve, a cor aparece marcada como faltando, com o valor da cor e um nome aproximado, e pode ir para uma lista de desejos. A paleta é mostrada também como uma prévia em listras. A pessoa dá um nome e salva. Sugestões de cores que ela não tem são cores, não produtos, e o app não indica linhas comerciais específicas.

### Projetos

Cada projeto tem nome, situação (planejando, fazendo ou pronta), foto da peça, datas, a paleta usada, as linhas usadas com a quantidade gasta de cada uma, ponto ou receita (um link ou uma nota), tamanho de agulha, medidas finais e um campo livre de notas, onde cabe por exemplo para quem a peça foi.

### Ligação entre projeto e cesta

Quando o projeto registra o consumo de uma linha, a cesta é atualizada sozinha, descontando esse consumo. Em qualquer momento a pessoa pode corrigir a conta, mudando o número no projeto ou ajustando direto a quantidade na cesta. Alterações posteriores recalculam só a diferença. A cesta avisa quando uma linha está acabando e quando zera, e linhas zeradas ou faltando numa paleta alimentam a lista de desejos. Em que momento exato o desconto ocorre (ao salvar o consumo, ao passar o projeto para fazendo ou ao marcá-lo como pronta) fica como escolha de quem constrói, desde que seja sempre corrigível e fique claro para a pessoa.

### Acervo

É uma galeria das fotos dos projetos, com filtro por cor e por situação, no mesmo clima do resto do app.

## Aparência

As referências indicam um fundo creme quente, verde folha, amarelo e laranja como cores principais, com rosa e verde suave de apoio. As ilustrações são desenhadas à mão, com plantas, flores e gatos, e as formas de flor ondulada servem de enfeite. A tipografia mistura uma fonte arredondada de título, uma fonte limpa de texto e, para detalhes, uma serifada condensada ou uma monoespaçada, pela mistura de fontes que ela disse gostar. Os mockups mostrados a ela (cesta, cadastro por foto e paleta) foram aprovados como direção. As marcas que aparecem nesses mockups são só exemplos. Ainda não foi decidido se o app tem uma mascote, como a do sapinho que ela achou fofo em uma das referências. Os desenhos podem ser gerados com ferramenta de imagem, como no Pantry Pop, e isso é uma sugestão.

## Dados

Cada conta tem suas linhas, paletas, projetos, lista de desejos e fotos. Uma paleta é formada por itens que apontam para uma linha da cesta ou para uma cor livre. Um projeto aponta para uma paleta opcional e para as linhas usadas, cada uma com sua quantidade. As regras de acesso garantem que uma conta nunca veja dados de outra.

## Riscos conhecidos

A cor de uma foto muda com a luz, por isso a confirmação e o ajuste são parte obrigatória do fluxo. A leitura do rótulo pode errar ou ler pela metade, e o app trata isso como normal. Cada leitura por IA tem custo, e uma foto com vários novelos custa mais e erra mais do que uma foto de um novelo, então convém limitar quantas leituras por dia cada conta pode fazer. Fotos pessoais ficam guardadas na nuvem, o que pede armazenamento privado.

## O que fica para quem constrói

Nomes de tabelas e campos, o desenho fino de cada tela, a escolha entre link por email e senha, o limite diário de leituras, a regra exata de quando o desconto de consumo acontece, o método de cálculo da cor dominante da foto e a ordem em que as partes são entregues.
