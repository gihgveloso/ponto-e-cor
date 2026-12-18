import { useEffect, useState } from 'react';
import { T } from '../textos';
import { irPara } from '../rotas';
import { Botao } from '../ui/Botao';
import { CampoQuantidade } from '../ui/CampoQuantidade';
import { Novelo } from './Novelo';
import { FormLinha } from './FormLinha';
import { buscarLinha, atualizarLinha, excluirLinha, urlDaFoto, type Linha } from './linhas';

export function DetalheLinha({ id }: { id: string }) {
  const [linha, setLinha] = useState<Linha | null | undefined>(undefined);
  const [foto, setFoto] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    buscarLinha(id).then(setLinha).catch(() => setLinha(null));
  }, [id]);
  useEffect(() => {
    if (linha?.foto_path) urlDaFoto(linha.foto_path).then(setFoto);
  }, [linha?.foto_path]);

  if (linha === undefined) return <p className="tela">{T.geral.carregando}</p>;
  if (linha === null) return <p className="tela">{T.linha.naoEncontrada}</p>;
  if (editando) return <FormLinha linha={linha} aoSalvar={(l) => { setLinha(l); setEditando(false); }} aoCancelar={() => setEditando(false)} />;

  async function mudar(d: Partial<Linha>) {
    setErro(null);
    const antes = linha!;
    setLinha({ ...antes, ...d });
    try {
      setLinha(await atualizarLinha(antes.id, d));
    } catch {
      setLinha(antes);
      setErro(T.geral.erroGenerico);
    }
  }

  async function excluir() {
    await excluirLinha(linha!);
    irPara({ tela: 'cesta' });
  }

  return (
    <section className="tela detalhe-linha">
      <Botao variante="texto" onClick={() => irPara({ tela: 'cesta' })}>← {T.abas.cesta}</Botao>
      <div className="detalhe-topo">
        <Novelo cor={linha.cor_hex} quantidade={linha.quantidade} tamanho={120} />
        <div>
          <h1>{linha.nome}</h1>
          <p className="detalhe">{[linha.marca, linha.codigo].filter(Boolean).join(' · ')}</p>
          <p className="detalhe">{linha.cor_hex.toUpperCase()}</p>
        </div>
      </div>
      {foto && <img className="foto-anexada" src={foto} alt={T.linha.fotoAnexada} />}

      <CampoQuantidade id="quantidade" valor={linha.quantidade} aoMudar={(q) => mudar({ quantidade: q })} />
      {erro && <p className="erro" role="alert">{erro}</p>}

      <dl className="ficha">
        {([['fibra', T.linha.fibra], ['espessura', T.linha.espessura]] as const).map(([k, r]) =>
          linha[k] ? <div key={k}><dt>{r}</dt><dd>{linha[k]}</dd></div> : null)}
        {linha.metragem_m != null && <div><dt>{T.linha.metragem}</dt><dd>{linha.metragem_m} m</dd></div>}
      </dl>

      <div className="acoes">
        <Botao variante="secundario" aria-pressed={linha.favorita} onClick={() => mudar({ favorita: !linha.favorita })}>
          {linha.favorita ? T.linha.desfavoritar : T.linha.favoritar}
        </Botao>
        <Botao variante="secundario" onClick={() => setEditando(true)}>{T.linha.editar}</Botao>
      </div>

      <div className="zona-perigo">
        {!confirmandoExclusao ? (
          <Botao variante="perigo" onClick={() => setConfirmandoExclusao(true)}>{T.linha.excluir}</Botao>
        ) : (
          <>
            <p>{T.linha.excluirPergunta}</p>
            <div className="acoes">
              <Botao variante="secundario" onClick={() => setConfirmandoExclusao(false)}>{T.geral.cancelar}</Botao>
              <Botao variante="perigo" onClick={excluir}>{T.linha.excluirSim}</Botao>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
