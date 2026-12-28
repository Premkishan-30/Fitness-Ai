export default function Brand({ page, onNavigate }) {
  const onHome = page === 'home';
  return (
    <a
      className="fx-brand"
      href={onHome ? '#top' : '/'}
      aria-label="FitnessAI home"
      onClick={onHome ? undefined : (event) => { event.preventDefault(); onNavigate('/'); }}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 17h6l3-9 6 18 4-12 2 3h5" /></svg>
      FitnessAI
    </a>
  );
}
