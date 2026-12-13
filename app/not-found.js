import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <h1 className="display-6">Nie znaleziono strony</h1>
      <p className="text-secondary">Adres jest niepoprawny albo strona została usunięta.</p>
      <Link href="/" className="btn btn-primary">Wróć na stronę główną</Link>
    </div>
  );
}
