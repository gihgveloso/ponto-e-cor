import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AbaEmBreve } from '../../src/ui/AbaEmBreve';
import { T } from '../../src/textos';

describe('AbaEmBreve', () => {
  it('mostra o texto e o ícone da aba de paletas', () => {
    const { container } = render(<AbaEmBreve aba="paletas" />);
    expect(screen.getByText(T.emBreve.paletas)).toBeInTheDocument();
    expect(container.querySelector('img')?.getAttribute('src')).toContain('a07b-icone-paletas.png');
  });
});
