import { T } from '../textos';
import { irPara, type Rota } from '../rotas';
import { urlAsset, type NomeAsset } from './assets';

const ABAS: { tela: 'cesta' | 'paletas' | 'projetos'; icone: NomeAsset }[] = [
  { tela: 'cesta', icone: 'iconeCesta' },
  { tela: 'paletas', icone: 'iconePaletas' },
  { tela: 'projetos', icone: 'iconeProjetos' },
];

export function BarraAbas({ rota }: { rota: Rota }) {
  const atual = rota.tela === 'paletas' || rota.tela === 'projetos' ? rota.tela : 'cesta';
  return (
    <nav className="barra-abas" aria-label="Seções">
      {ABAS.map((a) => (
        <button
          key={a.tela}
          type="button"
          className={`aba${atual === a.tela ? ' aba-ativa' : ''}`}
          aria-current={atual === a.tela ? 'page' : undefined}
          onClick={() => irPara({ tela: a.tela })}
        >
          <img src={urlAsset(a.icone)} alt="" width={32} height={32} />
          <span>{T.abas[a.tela]}</span>
        </button>
      ))}
    </nav>
  );
}
