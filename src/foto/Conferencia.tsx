import { useState, type MouseEvent } from 'react';
import { T } from '../textos';
import { Botao } from '../ui/Botao';
import { CampoQuantidade } from '../ui/CampoQuantidade';
import { Novelo } from '../cesta/Novelo';
import { criarLinha, type Linha } from '../cesta/linhas';
import { lerQuantidade } from '../cesta/quantidade';
import { corNoPonto, type Caixa, type Pixels } from '../cor/dominante';
import { aplicarAjuste, LIMITE_BRILHO, LIMITE_TOM, SEM_AJUSTE, type Ajuste } from '../cor/ajuste';
import { registrarNoCatalogo } from './catalogo';

export type OrigemCor = 'catalogo' | 'foto' | 'toque' | 'manual';
export type ItemConferencia = {
  marca: string | null;
  nomeCor: string | null;
  codigo: string | null;
  fibra: string | null;
  metragemM: number | null;
  caixa: Caixa | null;
  corBase: string | null;
  origemCor: OrigemCor | null;
};

type Props = {
  itens: ItemConferencia[];        // na fase 1 sempre um item; a lista já prevê a foto com vários novelos
  fotoUrl: string;
  pixels: Pixels;
  enviarFoto: () => Promise<string>;
  aoSalvar: (linhas: Linha[]) => void;
  aoDescartar: () => void;
};

const ORIGEM_TEXTO: Record<OrigemCor, string> = {
  catalogo: T.foto.origemCatalogo, foto: T.foto.origemFoto, toque: T.foto.origemToque, manual: '',
};

export function Conferencia({ itens, fotoUrl, pixels, enviarFoto, aoSalvar, aoDescartar }: Props) {
  // Fase 1: um item por foto. A fase 4 transforma isto numa lista com descartar e juntar.
  const [item] = itens;
  return <CartaoItem item={item} fotoUrl={fotoUrl} pixels={pixels} enviarFoto={enviarFoto} aoSalvar={(l) => aoSalvar([l])} aoDescartar={aoDescartar} />;
}

type PropsItem = { item: ItemConferencia; fotoUrl: string; pixels: Pixels; enviarFoto: () => Promise<string>; aoSalvar: (l: Linha) => void; aoDescartar: () => void };

function CartaoItem({ item, fotoUrl, pixels, enviarFoto, aoSalvar, aoDescartar }: PropsItem) {
  const [nome, setNome] = useState(item.nomeCor ?? '');
  const [marca, setMarca] = useState(item.marca ?? '');
  const [codigo, setCodigo] = useState(item.codigo ?? '');
  const [fibra, setFibra] = useState(item.fibra ?? '');
  const [metragem, setMetragem] = useState(item.metragemM != null ? String(item.metragemM) : '');
  const [quantidade, setQuantidade] = useState(1);
  const [quantidadeOk, setQuantidadeOk] = useState(true);
  const [corBase, setCorBase] = useState(item.corBase);
  const [origem, setOrigem] = useState(item.origemCor);
  const [ajuste, setAjuste] = useState<Ajuste>(SEM_AJUSTE);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const cor = corBase ? aplicarAjuste(corBase, ajuste) : null;

  function tocarFoto(e: MouseEvent<HTMLImageElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    setCorBase(corNoPonto(pixels, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height));
    setOrigem('toque');
    setAjuste(SEM_AJUSTE);
  }

  async function salvar() {
    setErro(null);
    if (!cor) return;
    if (!nome.trim()) return setErro(T.linha.nomeObrigatorio);
    if (!quantidadeOk) return;
    const m = metragem.trim() === '' ? null : lerQuantidade(metragem);
    if (metragem.trim() !== '' && m === null) return setErro(T.linha.metragemInvalida);
    setSalvando(true);
    try {
      const foto_path = await enviarFoto();
      const vazio = (s: string) => (s.trim() === '' ? null : s.trim());
      const linha = await criarLinha({
        nome: nome.trim(), marca: vazio(marca), codigo: vazio(codigo), cor_hex: cor, fibra: vazio(fibra), espessura: null,
        metragem_m: m, quantidade, favorita: false, foto_path, origem: 'foto',
      });
      if (origem !== 'catalogo' && marca.trim() && codigo.trim())
        await registrarNoCatalogo({ marca: marca.trim(), codigo: codigo.trim(), nome_cor: vazio(nome), cor_hex: cor }).catch(() => {});
      aoSalvar(linha);
    } catch {
      setErro(T.geral.erroGenerico);
      setSalvando(false);
    }
  }

  return (
    <section className="tela conferencia">
      <h1>{T.foto.conferir}</h1>
      <p className="detalhe">{T.foto.conferirDica}</p>

      <div className="foto-toque">
        <img src={fotoUrl} alt={T.linha.fotoAnexada} onClick={tocarFoto} />
        {item.caixa && origem === 'foto' && (
          <span className="caixa-novelo" style={{ left: `${item.caixa.x * 100}%`, top: `${item.caixa.y * 100}%`, width: `${item.caixa.w * 100}%`, height: `${item.caixa.h * 100}%` }} />
        )}
      </div>
      <p className="detalhe">{T.foto.tocarFoto}</p>

      <div className="cartao cor-conferida">
        <Novelo cor={cor ?? '#ffffff'} quantidade={quantidade} tamanho={112} />
        <div className="cor-info">
          {cor ? <p className="detalhe">{cor.toUpperCase()}</p> : <p className="aviso">{T.foto.toqueParaCor}</p>}
          {origem && origem !== 'manual' && <p className="origem-cor">{ORIGEM_TEXTO[origem]}</p>}
          <div className="campo campo-cor">
            <label htmlFor="cor-manual">{T.linha.cor}</label>
            <input id="cor-manual" type="color" value={cor ?? '#ffffff'}
              onChange={(e) => { setCorBase(e.target.value); setOrigem('manual'); setAjuste(SEM_AJUSTE); }} />
          </div>
        </div>
        {corBase && (
          <div className="ajustes">
            <Deslizante id="tom" rotulo={T.foto.tom} min={-LIMITE_TOM} max={LIMITE_TOM} passo={1} valor={ajuste.tom} aoMudar={(tom) => setAjuste({ ...ajuste, tom })} />
            <Deslizante id="brilho" rotulo={T.foto.brilho} min={-LIMITE_BRILHO} max={LIMITE_BRILHO} passo={0.01} valor={ajuste.brilho} aoMudar={(brilho) => setAjuste({ ...ajuste, brilho })} />
            {(ajuste.tom !== 0 || ajuste.brilho !== 0) && <Botao variante="texto" onClick={() => setAjuste(SEM_AJUSTE)}>{T.foto.restaurar}</Botao>}
          </div>
        )}
      </div>

      <CampoTexto id="nome" rotulo={T.linha.nome} valor={nome} aoMudar={setNome} />
      <CampoTexto id="marca" rotulo={T.linha.marca} valor={marca} aoMudar={setMarca} />
      <CampoTexto id="codigo" rotulo={T.linha.codigo} valor={codigo} aoMudar={setCodigo} />
      <CampoTexto id="fibra" rotulo={T.linha.fibra} valor={fibra} aoMudar={setFibra} />
      <CampoTexto id="metragem" rotulo={T.linha.metragem} valor={metragem} aoMudar={setMetragem} />
      <CampoQuantidade id="quantidade" valor={quantidade} aoMudar={setQuantidade} aoValidar={setQuantidadeOk} />

      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes">
        <Botao variante="secundario" onClick={aoDescartar}>{T.foto.descartar}</Botao>
        <Botao onClick={salvar} disabled={!cor || salvando}>{T.geral.salvar}</Botao>
      </div>
    </section>
  );
}

function Deslizante({ id, rotulo, min, max, passo, valor, aoMudar }: { id: string; rotulo: string; min: number; max: number; passo: number; valor: number; aoMudar: (n: number) => void }) {
  return (
    <div className="campo deslizante">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} type="range" min={min} max={max} step={passo} value={valor} onChange={(e) => aoMudar(Number(e.target.value))} />
    </div>
  );
}

function CampoTexto({ id, rotulo, valor, aoMudar }: { id: string; rotulo: string; valor: string; aoMudar: (s: string) => void }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} value={valor} onChange={(e) => aoMudar(e.target.value)} />
    </div>
  );
}
