// Strona główna (komponent serwerowy – statyczna treść, bez pobierania danych).
import Link from 'next/link';

const FEATURES = [
  { title: 'Przeglądaj wydarzenia', text: 'Wyszukuj po nazwie lub miejscu, filtruj nadchodzące i sortuj listę.' },
  { title: 'Zapisuj uczestników', text: 'Aplikacja pilnuje limitu miejsc i nie pozwala zapisać tej samej osoby dwa razy.' },
  { title: 'Zarządzaj wydarzeniami', text: 'Dodawaj, edytuj i usuwaj wydarzenia – zmiany od razu widać na liście.' },
];

export default function HomePage() {
  return (
    <>
      <section className="p-4 p-md-5 mb-4 bg-white rounded-3 shadow-sm">
        <h1 className="display-6 fw-semibold">Zapisy na wydarzenia i szkolenia</h1>
        <p className="lead text-secondary col-lg-8">
          Prosta aplikacja dla organizatorów szkoleń, warsztatów i spotkań w firmie lub na uczelni.
          Zastępuje arkusze i maile – w jednym miejscu widać wydarzenia, wolne miejsca i listę uczestników.
        </p>
        <div className="d-flex flex-wrap gap-2">
          <Link href="/wydarzenia" className="btn btn-primary btn-lg">Zobacz wydarzenia</Link>
          <Link href="/wydarzenia/nowe" className="btn btn-outline-primary btn-lg">Dodaj wydarzenie</Link>
        </div>
      </section>

      <div className="row g-3">
        {FEATURES.map((f) => (
          <div className="col-12 col-md-4" key={f.title}>
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <h2 className="h5 card-title">{f.title}</h2>
                <p className="card-text text-secondary">{f.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
