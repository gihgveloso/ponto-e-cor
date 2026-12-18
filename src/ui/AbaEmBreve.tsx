import { T } from '../textos';
import { urlAsset } from './assets';
import { Flor } from './Flor';

export function AbaEmBreve({ aba }: { aba: 'paletas' | 'projetos' }) {
  return (
    <section className="tela em-breve">
      <img src={urlAsset(aba === 'paletas' ? 'iconePaletas' : 'iconeProjetos')} alt="" width={128} height={128} />
      <h1>
        {T.emBreve.titulo} <Flor cor="var(--amarelo)" tamanho={22} />
      </h1>
      <p>{T.emBreve[aba]}</p>
    </section>
  );
}
