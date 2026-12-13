// Komunikat w trakcie ładowania danych (komponent Bootstrap "spinner").
export default function LoadingSpinner({ text = 'Ładowanie…' }) {
  return (
    <div className="d-flex align-items-center gap-2 text-secondary py-4" role="status">
      <div className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
