import { useEffect, useMemo, useState } from 'react';
import { T } from '../textos';
import { irPara } from '../rotas';
import { Botao } from '../ui/Botao';
import { Chip } from '../ui/Chip';
import { Flor } from '../ui/Flor';
import { urlAsset } from '../ui/assets';
import { FAMILIAS, familiaDaCor, type Familia } from '../cor/familias';
import { Novelo } from './Novelo';
import { formatarQuantidade } from './quantidade';
import { listarLinhas, type Linha } from './linhas';

const semAcento = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function Cesta() {
  const [linhas, setLinhas] = useState<Linha[] | null>(null);
  const [erro, setErro] = useState(false);
  const [busca, setBusca] = useState('');
  const [familia, setFamilia] = useState<Familia | null>(null);
  const [marca, setMarca] = useState('');
  const [soFavoritas, setSoFavoritas] = useState(false);

  useEffect(() => {
    listarLinhas().then(setLinhas).catch(() => setErro(true));
  }, []);

  const comFamilia = useMemo(() => (linhas ?? []).map((l) => ({ l, f: familiaDaCor(l.cor_hex) })), [linhas]);
  const familiasPresentes = FAMILIAS.filter((f) => comFamilia.some((x) => x.f === f));
  const marcas = [...new Set(comFamilia.map((x) => x.l.marca).filter((m): m is string => !!m))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const termo = semAcento(busca.trim());
  const visiveis = comFamilia
    .filter(({ l, f }) =>
      (!termo || semAcento([l.nome, l.marca, l.codigo].filter(Boolean).join(' ')).includes(termo)) &&
      (!familia || f === familia) && (!marca || l.marca === marca) && (!soFavoritas || l.favorita))
    .map((x) => x.l);

  return (
    <section className="tela cesta">
      <header className="cesta-cabecalho">
        <div>
          <h1>{T.cesta.titulo} <Flor cor="var(--rosa)" tamanho={22} /></h1>
          {linhas && <p className="detalhe">{T.cesta.contagem(linhas.length)}</p>}
        </div>
        <img src={urlAsset('cestaTresNovelos')} alt="" width={72} height={72} />
        <button type="button" className="botao-conta" aria-label={T.conta.titulo} onClick={() => irPara({ tela: 'conta' })}>
          <Flor cor="var(--salvia)" tamanho={28} />
        </button>
      </header>

      {erro && <p className="erro" role="alert">{T.cesta.erroCarregar}</p>}
      {linhas === null && !erro && <p>{T.geral.carregando}</p>}

      {linhas && linhas.length === 0 && (
        <div className="vazio">
          <img src={urlAsset('cestaVazia')} alt="" width={220} height={220} />
          <p>{T.cesta.vazia}</p>
        </div>
      )}

      {linhas && linhas.length > 0 && (
        <>
          <div className="campo busca">
            <label htmlFor="busca" className="visualmente-oculto">{T.cesta.buscar}</label>
            <input id="busca" type="search" placeholder={T.cesta.buscarDica} value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          <div className="filtros" role="group" aria-label={T.cesta.filtroFamilia}>
            <Chip ativo={soFavoritas} onClick={() => setSoFavoritas(!soFavoritas)}>{T.cesta.favoritas}</Chip>
            {familiasPresentes.map((f) => (
              <Chip key={f} ativo={familia === f} onClick={() => setFamilia(familia === f ? null : f)}>{T.familias[f]}</Chip>
            ))}
          </div>
          {marcas.length > 0 && (
            <div className="campo filtro-marca">
              <label htmlFor="marca">{T.cesta.filtroMarca}</label>
              <select id="marca" value={marca} onChange={(e) => setMarca(e.target.value)}>
                <option value="">{T.cesta.todasMarcas}</option>
                {marcas.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          )}
          {visiveis.length === 0 && <p className="vazio-filtro">{T.cesta.nadaEncontrado}</p>}
          <ul className="lista-linhas">
            {visiveis.map((l) => (
              <li key={l.id}>
                <button type="button" className="cartao item-linha" onClick={() => irPara({ tela: 'linha', id: l.id })}>
                  <Novelo cor={l.cor_hex} quantidade={l.quantidade} />
                  <span className="item-texto">
                    <span className="item-nome" data-testid="linha-nome">{l.nome}</span>
                    <span className="detalhe">{[l.marca, l.codigo].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="item-quantidade">{formatarQuantidade(l.quantidade)}{l.favorita ? ' ♥' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="acoes-cesta">
        <Botao className="botao-grande" onClick={() => irPara({ tela: 'nova-foto' })}>{T.cesta.fotografar}</Botao>
        <Botao variante="texto" onClick={() => irPara({ tela: 'nova-linha' })}>{T.cesta.manual}</Botao>
      </div>
    </section>
  );
}
