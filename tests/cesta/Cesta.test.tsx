import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { T } from '../../src/textos';
import type { Linha } from '../../src/cesta/linhas';

const base = { codigo: null, fibra: null, espessura: null, metragem_m: null, foto_path: null, origem: 'manual', cor_l: null, cor_c: null, cor_h: null, criada_em: '' } as const;
const LINHAS: Linha[] = [
  { ...base, id: '1', nome: 'Mel', marca: 'Círculo', cor_hex: '#f4c542', quantidade: 2, favorita: true },
  { ...base, id: '2', nome: 'Folha', marca: 'Pingouin', cor_hex: '#6ca24a', quantidade: 0.5, favorita: false },
  { ...base, id: '3', nome: 'Céu', marca: 'Círculo', cor_hex: '#2f5da8', quantidade: 1, favorita: false },
];
const listarLinhas = vi.fn();
vi.mock('../../src/cesta/linhas', () => ({ listarLinhas }));
const { Cesta } = await import('../../src/cesta/Cesta');

const nomes = () => screen.queryAllByTestId('linha-nome').map((e) => e.textContent);

describe('Cesta', () => {
  it('lista cada linha como novelo com nome', async () => {
    listarLinhas.mockResolvedValue(LINHAS);
    const { container } = render(<Cesta />);
    expect(await screen.findByText('Mel')).toBeInTheDocument();
    expect(container.querySelectorAll('.novelo')).toHaveLength(3);
    expect(nomes()).toEqual(['Mel', 'Folha', 'Céu']);
  });

  it('busca pelo nome sem ligar para acento', async () => {
    listarLinhas.mockResolvedValue(LINHAS);
    render(<Cesta />);
    await screen.findByText('Mel');
    await userEvent.type(screen.getByLabelText(T.cesta.buscar), 'ceu');
    expect(nomes()).toEqual(['Céu']);
  });

  it('filtra por família, marca e favoritas', async () => {
    listarLinhas.mockResolvedValue(LINHAS);
    render(<Cesta />);
    await screen.findByText('Mel');
    const familias = screen.getByRole('group', { name: T.cesta.filtroFamilia });
    await userEvent.click(within(familias).getByRole('button', { name: T.familias.verde }));
    expect(nomes()).toEqual(['Folha']);
    await userEvent.click(within(familias).getByRole('button', { name: T.familias.verde }));
    await userEvent.selectOptions(screen.getByLabelText(T.cesta.filtroMarca), 'Círculo');
    expect(nomes()).toEqual(['Mel', 'Céu']);
    await userEvent.click(screen.getByRole('button', { name: T.cesta.favoritas }));
    expect(nomes()).toEqual(['Mel']);
  });

  it('cesta vazia mostra a ilustração e o convite', async () => {
    listarLinhas.mockResolvedValue([]);
    const { container } = render(<Cesta />);
    expect(await screen.findByText(T.cesta.vazia)).toBeInTheDocument();
    expect(container.querySelector('img[src*="a05-cesta-vazia"]')).not.toBeNull();
  });

  it('mostra os botões de cadastro', async () => {
    listarLinhas.mockResolvedValue(LINHAS);
    render(<Cesta />);
    await screen.findByText('Mel');
    expect(screen.getByRole('button', { name: T.cesta.fotografar })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: T.cesta.manual })).toBeInTheDocument();
  });
});
