import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';
import type { ItemConferencia } from '../../src/foto/Conferencia';

const criarLinha = vi.fn(async (d: object) => ({ id: 'n1', ...d }));
const registrarNoCatalogo = vi.fn().mockResolvedValue(undefined);
vi.mock('../../src/cesta/linhas', () => ({ criarLinha }));
vi.mock('../../src/foto/catalogo', () => ({ registrarNoCatalogo }));
const { Conferencia } = await import('../../src/foto/Conferencia');

const pixels = { data: new Uint8ClampedArray(4 * 4), width: 2, height: 2 };
const item = (extra: Partial<ItemConferencia> = {}): ItemConferencia => ({
  marca: 'Círculo', nomeCor: 'Verde Folha', codigo: '8001', fibra: '100% algodão', metragemM: 150,
  caixa: null, corBase: '#6ca24a', origemCor: 'foto', ...extra,
});
const enviarFoto = vi.fn().mockResolvedValue('u1/f.jpg');
const corDoNovelo = (c: HTMLElement) => (c.querySelector('.novelo-cor') as HTMLElement).style.backgroundColor;

function montar(i: ItemConferencia, aoSalvar = vi.fn()) {
  return render(<Conferencia itens={[i]} fotoUrl="blob:x" pixels={pixels} enviarFoto={enviarFoto} aoSalvar={aoSalvar} aoDescartar={() => {}} />);
}

beforeEach(() => vi.clearAllMocks());

describe('Conferencia', () => {
  it('mostra os dados lidos para conferir', () => {
    montar(item());
    expect(screen.getByLabelText(T.linha.nome)).toHaveValue('Verde Folha');
    expect(screen.getByLabelText(T.linha.marca)).toHaveValue('Círculo');
    expect(screen.getByLabelText(T.linha.codigo)).toHaveValue('8001');
    expect(screen.getByText(T.foto.origemFoto)).toBeInTheDocument();
  });

  it('o brilho muda o novelo na hora e a cor salva é a ajustada', async () => {
    const aoSalvar = vi.fn();
    const { container } = montar(item(), aoSalvar);
    const antes = corDoNovelo(container);
    fireEvent.change(screen.getByLabelText(T.foto.brilho), { target: { value: '0.15' } });
    const depois = corDoNovelo(container);
    expect(depois).not.toBe(antes);
    expect(criarLinha).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    const salvo = criarLinha.mock.calls[0][0] as { cor_hex: string; origem: string; foto_path: string };
    expect(salvo.cor_hex).not.toBe('#6ca24a');
    expect(salvo.origem).toBe('foto');
    expect(salvo.foto_path).toBe('u1/f.jpg');
    expect(aoSalvar).toHaveBeenCalled();
  });

  it('sem cor, Salvar fica desabilitado e pede um toque na foto', () => {
    montar(item({ corBase: null, origemCor: null }));
    expect(screen.getByRole('button', { name: T.geral.salvar })).toBeDisabled();
    expect(screen.getByText(T.foto.toqueParaCor)).toBeInTheDocument();
  });

  it('dá para escolher a cor à mão quando não há cor', () => {
    montar(item({ corBase: null, origemCor: null }));
    fireEvent.change(screen.getByLabelText(T.linha.cor), { target: { value: '#aa3355' } });
    expect(screen.getByRole('button', { name: T.geral.salvar })).toBeEnabled();
  });

  it('cor do catálogo aparece marcada e não é registrada de novo', async () => {
    montar(item({ origemCor: 'catalogo' }));
    expect(screen.getByText(T.foto.origemCatalogo)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    expect(registrarNoCatalogo).not.toHaveBeenCalled();
  });

  it('cor nova com marca e código vai para o catálogo com a cor confirmada', async () => {
    montar(item());
    fireEvent.change(screen.getByLabelText(T.foto.tom), { target: { value: '10' } });
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    const salvo = criarLinha.mock.calls[0][0] as { cor_hex: string };
    expect(registrarNoCatalogo).toHaveBeenCalledWith({ marca: 'Círculo', codigo: '8001', nome_cor: 'Verde Folha', cor_hex: salvo.cor_hex });
  });

  it('sem nome não salva', async () => {
    montar(item({ nomeCor: null }));
    await userEvent.click(screen.getByRole('button', { name: T.geral.salvar }));
    expect(screen.getByText(T.linha.nomeObrigatorio)).toBeInTheDocument();
    expect(criarLinha).not.toHaveBeenCalled();
  });

  it('descartar não salva nada', async () => {
    const aoDescartar = vi.fn();
    render(<Conferencia itens={[item()]} fotoUrl="blob:x" pixels={pixels} enviarFoto={enviarFoto} aoSalvar={() => {}} aoDescartar={aoDescartar} />);
    await userEvent.click(screen.getByRole('button', { name: T.foto.descartar }));
    expect(aoDescartar).toHaveBeenCalled();
    expect(criarLinha).not.toHaveBeenCalled();
  });
});

describe('toque na foto', () => {
  it('converte o toque em frações da imagem desenhada e usa a cor do ponto', async () => {
    const dominante = await import('../../src/cor/dominante');
    const espia = vi.spyOn(dominante, 'corNoPonto').mockReturnValue('#aa3355');
    montar(item({ corBase: null, origemCor: null }));
    const img = screen.getByAltText(T.linha.fotoAnexada);
    img.getBoundingClientRect = () => ({ left: 10, top: 20, width: 200, height: 300, right: 210, bottom: 320, x: 10, y: 20, toJSON() {} });
    fireEvent.click(img, { clientX: 60, clientY: 170 });
    expect(espia).toHaveBeenCalledWith(pixels, 0.25, 0.5);
    expect(screen.getByText(T.foto.origemToque)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: T.geral.salvar })).toBeEnabled();
  });

  it('a foto é desenhada sem sobra lateral (sem object-fit), para o toque e a caixa baterem', () => {
    const css = readFileSync('src/tema.css', 'utf8');
    const regra = css.match(/\.foto-toque img \{([^}]*)\}/)?.[1] ?? '';
    expect(regra).not.toMatch(/object-fit/);
    expect(regra).toMatch(/width: auto/);
  });
});
