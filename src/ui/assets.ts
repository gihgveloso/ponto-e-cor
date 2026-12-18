// Nomes dos assets do PRD (A01 a A17). Os arquivos ficam em public/assets/.
export const ASSETS = {
  noveloInteiro: 'a01-novelo-inteiro.png',
  noveloMetade: 'a02-novelo-metade.png',
  cartelaFlores: 'a03-cartela-flores.png',
  gatoCesta: 'a04-gato-cesta.png',
  cestaVazia: 'a05-cesta-vazia.png',
  cestaTresNovelos: 'a06-cesta-tres-novelos.png',
  iconeCesta: 'a07a-icone-cesta.png',
  iconePaletas: 'a07b-icone-paletas.png',
  iconeProjetos: 'a07c-icone-projetos.png',
  gatinhoNovelo: 'a08-gatinho-novelo.png',
  paletaFlor: 'a09-paleta-flor.png',
  noveloTracejado: 'a10-novelo-tracejado.png',
  sacolaFlor: 'a11-sacola-flor.png',
  molduraGato: 'a12-moldura-gato.png',
  iconePlanejando: 'a13a-icone-planejando.png',
  iconeFazendo: 'a13b-icone-fazendo.png',
  iconePronta: 'a13c-icone-pronta.png',
  molduraFotos: 'a14-moldura-fotos.png',
  padraoFlores: 'a15-padrao-flores.png',
  quatroGatos: 'a16-quatro-gatos.png',
  iconeApp: 'a17-icone-app.png',
} as const;

export type NomeAsset = keyof typeof ASSETS;
export const urlAsset = (n: NomeAsset) => `/assets/${ASSETS[n]}`;
