import { useRota } from './rotas';
import { useSessao } from './auth/useSessao';
import { Entrada } from './auth/Entrada';
import { Conta } from './auth/Conta';
import { NovaSenha } from './auth/NovaSenha';
import { BarraAbas } from './ui/BarraAbas';
import { AbaEmBreve } from './ui/AbaEmBreve';
import { T } from './textos';
import { irPara } from './rotas';
import { Cesta } from './cesta/Cesta';
import { DetalheLinha } from './cesta/DetalheLinha';
import { FormLinha } from './cesta/FormLinha';
import { NovaLinhaFoto } from './foto/NovaLinhaFoto';

export function App() {
  const rota = useRota();
  const { usuario, carregando, recuperando, terminarRecuperacao } = useSessao();

  if (carregando) return <p className="tela carregando">{T.geral.carregando}</p>;
  if (usuario && recuperando) return <div className="app sem-abas"><NovaSenha aoTerminar={terminarRecuperacao} /></div>;
  if (!usuario) return <div className="app sem-abas"><Entrada /></div>;

  let tela: React.ReactNode;
  switch (rota.tela) {
    case 'paletas':
      tela = <AbaEmBreve aba="paletas" />;
      break;
    case 'projetos':
      tela = <AbaEmBreve aba="projetos" />;
      break;
    case 'conta':
      tela = <Conta usuario={usuario} />;
      break;
    case 'linha':
      tela = <DetalheLinha id={rota.id} />;
      break;
    case 'nova-foto':
      tela = <NovaLinhaFoto usuarioId={usuario.id} />;
      break;
    case 'nova-linha':
      tela = <FormLinha aoSalvar={() => irPara({ tela: 'cesta' })} aoCancelar={() => irPara({ tela: 'cesta' })} />;
      break;
    default:
      tela = <Cesta />;
  }
  return (
    <div className="app">
      <main>{tela}</main>
      <BarraAbas rota={rota} />
    </div>
  );
}
