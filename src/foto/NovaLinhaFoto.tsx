import { useEffect, useState, type ChangeEvent } from 'react';
import { T } from '../textos';
import { irPara } from '../rotas';
import { Botao } from '../ui/Botao';
import { urlAsset } from '../ui/assets';
import { FormLinha } from '../cesta/FormLinha';
import { corDominante } from '../cor/dominante';
import { reduzirFoto, enviarFoto, blobParaDataUrl, type FotoReduzida } from './reduzir';
import { lerRotulo } from './leitura';
import { buscarNoCatalogo } from './catalogo';
import { Conferencia, type ItemConferencia } from './Conferencia';

const CHAVE_AVISO = 'ponto-e-cor:aviso-ia';

type Etapa =
  | { tipo: 'escolher'; erro?: string }
  | { tipo: 'aviso'; arquivo: File }
  | { tipo: 'lendo' }
  | { tipo: 'conferir'; itens: ItemConferencia[] }
  | { tipo: 'manual'; aviso: string };

export function NovaLinhaFoto({ usuarioId }: { usuarioId: string }) {
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'escolher' });
  const [foto, setFoto] = useState<(FotoReduzida & { url: string }) | null>(null);
  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.url); }, [foto]);

  function aoEscolher(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (localStorage.getItem(CHAVE_AVISO) !== 'aceito') return setEtapa({ tipo: 'aviso', arquivo });
    processar(arquivo);
  }

  async function processar(arquivo: File) {
    setEtapa({ tipo: 'lendo' });
    let reduzida: FotoReduzida;
    try {
      reduzida = await reduzirFoto(arquivo);
    } catch {
      return setEtapa({ tipo: 'escolher', erro: T.foto.erroFoto });
    }
    setFoto({ ...reduzida, url: URL.createObjectURL(reduzida.blob) });
    const leitura = await lerRotulo(await blobParaDataUrl(reduzida.blob));
    if (!leitura.ok) {
      const aviso = leitura.motivo === 'limite-conta' ? T.foto.limiteConta : leitura.motivo === 'limite-app' ? T.foto.limiteApp : T.foto.falhou;
      return setEtapa({ tipo: 'manual', aviso });
    }
    const lido = leitura.itens[0] ?? { marca: null, nomeCor: null, codigo: null, fibra: null, metragemM: null, caixaNovelo: null };
    const doCatalogo = await buscarNoCatalogo(lido.marca, lido.codigo);
    const item: ItemConferencia = {
      marca: lido.marca, nomeCor: lido.nomeCor ?? doCatalogo?.nome_cor?.slice(0, 120) ?? null, codigo: lido.codigo, fibra: lido.fibra,
      metragemM: lido.metragemM, caixa: lido.caixaNovelo,
      corBase: doCatalogo?.cor_hex ?? (lido.caixaNovelo ? corDominante(reduzida.pixels, lido.caixaNovelo) : null),
      origemCor: doCatalogo ? 'catalogo' : lido.caixaNovelo ? 'foto' : null,
    };
    setEtapa({ tipo: 'conferir', itens: [item] });
  }

  const voltarParaCesta = () => irPara({ tela: 'cesta' });
  const enviar = () => enviarFoto(usuarioId, foto!.blob);

  switch (etapa.tipo) {
    case 'aviso':
      return (
        <section className="tela aviso-ia">
          <h1>{T.foto.titulo}</h1>
          <p className="aviso">{T.foto.avisoIa}</p>
          <div className="acoes">
            <Botao variante="secundario" onClick={() => setEtapa({ tipo: 'escolher' })}>{T.geral.cancelar}</Botao>
            <Botao onClick={() => { localStorage.setItem(CHAVE_AVISO, 'aceito'); processar(etapa.arquivo); }}>{T.foto.avisoEntendi}</Botao>
          </div>
        </section>
      );
    case 'lendo':
      return (
        <section className="tela lendo" aria-live="polite">
          <img src={urlAsset('gatinhoNovelo')} alt="" width={220} height={220} />
          <p>{T.foto.lendo}</p>
        </section>
      );
    case 'conferir':
      return <Conferencia itens={etapa.itens} fotoUrl={foto!.url} pixels={foto!.pixels} enviarFoto={enviar} aoSalvar={voltarParaCesta} aoDescartar={voltarParaCesta} />;
    case 'manual':
      return <FormLinha iniciais={{ origem: 'foto' }} enviarFoto={enviar} fotoUrl={foto?.url} aviso={etapa.aviso} aoSalvar={voltarParaCesta} aoCancelar={voltarParaCesta} />;
    default:
      return (
        <section className="tela escolher-foto">
          <h1>{T.foto.titulo}</h1>
          <img src={urlAsset('cestaTresNovelos')} alt="" width={160} height={160} />
          <p>{T.foto.dica}</p>
          {etapa.erro && <p className="erro" role="alert">{etapa.erro}</p>}
          <label className="botao botao-principal botao-grande">
            {T.foto.tirar}
            <input className="visualmente-oculto" type="file" accept="image/*" capture="environment" onChange={aoEscolher} />
          </label>
          <label className="botao botao-secundario botao-grande">
            {T.foto.galeria}
            <input className="visualmente-oculto" type="file" accept="image/*" onChange={aoEscolher} />
          </label>
          <Botao variante="texto" onClick={voltarParaCesta}>{T.geral.cancelar}</Botao>
        </section>
      );
  }
}
