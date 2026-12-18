// Flor de cinco pétalas desenhada em SVG: só enfeite, nunca representa uma linha.
export function Flor({ cor, tamanho = 24, miolo = 'var(--laranja)' }: { cor: string; tamanho?: number; miolo?: string }) {
  const petalas = [0, 72, 144, 216, 288];
  return (
    <svg className="flor" width={tamanho} height={tamanho} viewBox="-12 -12 24 24" aria-hidden="true">
      {petalas.map((a) => (
        <ellipse key={a} cx="0" cy="-6" rx="4.6" ry="5.6" fill={cor} stroke="var(--marrom)" strokeWidth="0.6" transform={`rotate(${a})`} />
      ))}
      <circle r="3.2" fill={miolo} stroke="var(--marrom)" strokeWidth="0.6" />
    </svg>
  );
}
