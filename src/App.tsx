import { useRota } from './rotas';
import { BarraAbas } from './ui/BarraAbas';
import { AbaEmBreve } from './ui/AbaEmBreve';

export function App() {
  const rota = useRota();
  let tela: React.ReactNode;
  switch (rota.tela) {
    case 'paletas':
      tela = <AbaEmBreve aba="paletas" />;
      break;
    case 'projetos':
      tela = <AbaEmBreve aba="projetos" />;
      break;
    default:
      tela = <section className="tela"><h1>Cesta</h1></section>;
  }
  return (
    <div className="app">
      <main>{tela}</main>
      <BarraAbas rota={rota} />
    </div>
  );
}
