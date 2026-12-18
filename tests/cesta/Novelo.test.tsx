import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Novelo } from '../../src/cesta/Novelo';

describe('Novelo', () => {
  it('usa o novelo inteiro e pinta na cor da linha', () => {
    const { container } = render(<Novelo cor="#6ca24a" quantidade={2} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('a01-novelo-inteiro.png');
    const camada = container.querySelector('.novelo-cor') as HTMLElement;
    expect(camada.style.backgroundColor).toBe('rgb(108, 162, 74)');
  });
  it('usa o novelo pela metade quando sobra menos de um', () => {
    const { container } = render(<Novelo cor="#6ca24a" quantidade={0.5} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('a02-novelo-metade.png');
  });
});
