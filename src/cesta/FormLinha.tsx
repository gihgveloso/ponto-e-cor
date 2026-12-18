import { useState, type FormEvent } from 'react';
import { T } from '../textos';
import { Botao } from '../ui/Botao';
import { CampoQuantidade } from '../ui/CampoQuantidade';
import { hexValido } from '../cor/oklab';
import { lerQuantidade } from './quantidade';
import { Novelo } from './Novelo';
import { criarLinha, atualizarLinha, type Linha, type NovaLinha } from './linhas';

type Props = {
  linha?: Linha;                           // quando presente, edita em vez de criar
  iniciais?: Partial<NovaLinha>;
  enviarFoto?: () => Promise<string>;      // envia a foto anexada e devolve o caminho
  fotoUrl?: string;
  aviso?: string;
  aoSalvar: (l: Linha) => void;
  aoCancelar: () => void;
};

const vazio = (s: string) => (s.trim() === '' ? null : s.trim());

export function FormLinha({ linha, iniciais, enviarFoto, fotoUrl, aviso, aoSalvar, aoCancelar }: Props) {
  const ini = { ...iniciais, ...linha };
  const [nome, setNome] = useState(ini.nome ?? '');
  const [marca, setMarca] = useState(ini.marca ?? '');
  const [codigo, setCodigo] = useState(ini.codigo ?? '');
  const [cor, setCor] = useState(ini.cor_hex ?? '#c7ddae');
  const [fibra, setFibra] = useState(ini.fibra ?? '');
  const [espessura, setEspessura] = useState(ini.espessura ?? '');
  const [metragem, setMetragem] = useState(ini.metragem_m != null ? String(ini.metragem_m) : '');
  const [quantidade, setQuantidade] = useState(ini.quantidade ?? 1);
  const [quantidadeOk, setQuantidadeOk] = useState(true);
  const [favorita, setFavorita] = useState(ini.favorita ?? false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (!nome.trim()) return setErro(T.linha.nomeObrigatorio);
    if (!quantidadeOk) return;
    if (!hexValido(cor)) return setErro(T.linha.corInvalida);
    const m = metragem.trim() === '' ? null : lerQuantidade(metragem);
    if (metragem.trim() !== '' && m === null) return setErro(T.linha.metragemInvalida);
    setSalvando(true);
    try {
      const dados: NovaLinha = {
        nome: nome.trim(), marca: vazio(marca), codigo: vazio(codigo), cor_hex: cor.trim().toLowerCase(),
        fibra: vazio(fibra), espessura: vazio(espessura), metragem_m: m, quantidade, favorita,
        foto_path: linha?.foto_path ?? iniciais?.foto_path ?? null, origem: linha?.origem ?? iniciais?.origem ?? 'manual',
      };
      if (enviarFoto && !dados.foto_path) dados.foto_path = await enviarFoto();
      aoSalvar(linha ? await atualizarLinha(linha.id, dados) : await criarLinha(dados));
    } catch {
      setErro(T.geral.erroGenerico);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="tela form-linha" onSubmit={salvar} noValidate>
      <h1>{linha ? T.linha.editar : T.linha.nova}</h1>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      {fotoUrl && <img className="foto-anexada" src={fotoUrl} alt={T.linha.fotoAnexada} />}
      <div className="cor-escolha">
        <Novelo cor={hexValido(cor) ? cor : '#c7ddae'} quantidade={quantidade} tamanho={96} />
        <div className="campo">
          <label htmlFor="cor-seletor">{T.linha.cor}</label>
          <input id="cor-seletor" type="color" value={hexValido(cor) ? cor.toLowerCase() : '#c7ddae'} onChange={(e) => setCor(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="cor-hex">{T.linha.corHex}</label>
          <input id="cor-hex" className="detalhe" value={cor} maxLength={7} onChange={(e) => setCor(e.target.value)} />
        </div>
      </div>
      <Campo id="nome" rotulo={T.linha.nome} valor={nome} aoMudar={setNome} />
      <Campo id="marca" rotulo={T.linha.marca} valor={marca} aoMudar={setMarca} />
      <Campo id="codigo" rotulo={T.linha.codigo} valor={codigo} aoMudar={setCodigo} />
      <Campo id="fibra" rotulo={T.linha.fibra} valor={fibra} aoMudar={setFibra} />
      <Campo id="espessura" rotulo={T.linha.espessura} valor={espessura} aoMudar={setEspessura} />
      <Campo id="metragem" rotulo={T.linha.metragem} valor={metragem} aoMudar={setMetragem} modo="decimal" />
      <CampoQuantidade id="quantidade" valor={quantidade} aoMudar={setQuantidade} aoValidar={setQuantidadeOk} />
      <label className="caixa">
        <input type="checkbox" checked={favorita} onChange={(e) => setFavorita(e.target.checked)} /> {T.linha.favorita}
      </label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="acoes">
        <Botao variante="secundario" onClick={aoCancelar}>{T.geral.cancelar}</Botao>
        <Botao type="submit" disabled={salvando}>{T.geral.salvar}</Botao>
      </div>
    </form>
  );
}

function Campo({ id, rotulo, valor, aoMudar, modo }: { id: string; rotulo: string; valor: string; aoMudar: (s: string) => void; modo?: 'decimal' }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} value={valor} inputMode={modo} onChange={(e) => aoMudar(e.target.value)} />
    </div>
  );
}
