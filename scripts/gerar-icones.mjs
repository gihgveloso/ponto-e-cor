// Gera os ícones do PWA a partir do A17 (public/assets/a17-icone-app.png).
// Rode de novo depois de trocar o A17 pelo definitivo: node scripts/gerar-icones.mjs
import sharp from 'sharp';

const origem = 'public/assets/a17-icone-app.png';
const saidas = [
  ['public/pwa-192.png', 192],
  ['public/pwa-512.png', 512],
  ['public/apple-touch-icon.png', 180],
  ['public/favicon-32.png', 32],
];
for (const [caminho, lado] of saidas) {
  await sharp(origem).resize(lado, lado).png().toFile(caminho);
  console.log('gerado', caminho);
}
