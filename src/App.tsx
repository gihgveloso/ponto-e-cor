import { useRota } from './rotas';
import { useSessao } from './auth/useSessao';
import { Entrada } from './auth/Entrada';
import { Conta } from './auth/Conta';
import { BarraAbas } from './ui/BarraAbas';
import { AbaEmBreve } from './ui/AbaEmBreve';
import { T } from './textos';

export function App() {
  const rota = useRota();
  const { usuario, carregando } = useSessao();

  if (carregando) return <p className="tela carregando">{T.geral.carregando}</p>;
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
    default:
      tela = <section className="tela"><h1>{T.abas.cesta}</h1></section>;
  }
  return (
    <div className="app">
      <main>{tela}</main>
      <BarraAbas rota={rota} />
    </div>
  );
}
