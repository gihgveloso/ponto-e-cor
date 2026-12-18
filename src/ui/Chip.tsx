export function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={`chip${ativo ? ' chip-ativo' : ''}`} aria-pressed={ativo} onClick={onClick}>
      {children}
    </button>
  );
}
