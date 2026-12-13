'use client';
// Strona dynamiczna: szczegóły wydarzenia pod adresem /wydarzenia/:id.
// Pokazuje dane wydarzenia, listę uczestników i formularz zapisu.
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import ConfirmModal from '@/components/ConfirmModal';
import ErrorAlert from '@/components/ErrorAlert';
import LoadingSpinner from '@/components/LoadingSpinner';
import RegistrationForm from '@/components/RegistrationForm';
import SeatsBadge from '@/components/SeatsBadge';
import { apiFetch } from '@/lib/api-client';
import { formatDate } from '@/lib/format';
import { showToast } from '@/lib/toast';

export default function EventDetailsPage() {
  const { id } = useParams(); // parametr z adresu, np. "15"
  const router = useRouter();

  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const [confirm, setConfirm] = useState(null); // { type: 'event' } | { type: 'registration', item }
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      // Dwa niezależne żądania wysyłamy równolegle.
      const [eventData, regs] = await Promise.all([
        apiFetch(`/api/events/${id}`),
        apiFetch(`/api/events/${id}/registrations`),
      ]);
      setEvent(eventData);
      setRegistrations(regs);
    } catch (err) {
      if (err.status === 404 || err.status === 400) setNotFound(true);
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleRegister(values) {
    await apiFetch(`/api/events/${id}/registrations`, {
      method: 'POST',
      body: JSON.stringify(values),
    });
    showToast(`Zapisano: ${values.name}.`);
    await load(); // odświeżenie liczby miejsc i listy uczestników
  }

  async function handleConfirm() {
    setBusy(true);
    try {
      if (confirm.type === 'event') {
        await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
        showToast(`Usunięto wydarzenie „${event.title}”.`);
        router.push('/wydarzenia');
        return;
      }
      await apiFetch(`/api/registrations/${confirm.item.id}`, { method: 'DELETE' });
      showToast(`Wypisano: ${confirm.item.name}.`);
      setConfirm(null);
      await load();
    } catch (err) {
      showToast(err.message, 'danger');
      setConfirm(null);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingSpinner text="Ładowanie wydarzenia…" />;

  if (notFound) {
    return (
      <div className="text-center py-5">
        <h1 className="h3">Nie znaleziono wydarzenia</h1>
        <p className="text-secondary">Wydarzenie mogło zostać usunięte.</p>
        <Link href="/wydarzenia" className="btn btn-primary">Wróć do listy</Link>
      </div>
    );
  }

  if (error) return <ErrorAlert message={error} onRetry={load} />;

  const isFull = event.registered >= event.capacity;
  const percent = Math.round((event.registered / event.capacity) * 100);

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link href="/wydarzenia">Wydarzenia</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{event.title}</li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <h1 className="h3">{event.title}</h1>
              <p className="text-secondary mb-2">{formatDate(event.date)} · {event.location}</p>
              <SeatsBadge registered={event.registered} capacity={event.capacity} />
              {event.description && <p className="mt-3 mb-0" style={{ whiteSpace: 'pre-line' }}>{event.description}</p>}
            </div>
            <div className="card-footer bg-transparent d-flex gap-2">
              <Link href={`/wydarzenia/${event.id}/edytuj`} className="btn btn-outline-secondary">Edytuj</Link>
              <button type="button" className="btn btn-outline-danger ms-auto" onClick={() => setConfirm({ type: 'event' })}>
                Usuń wydarzenie
              </button>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h6 text-secondary">Zajęte miejsca</h2>
              <div className="progress mb-2" role="progressbar" aria-label="Zajęte miejsca"
                aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                <div className={`progress-bar ${isFull ? 'bg-danger' : ''}`} style={{ width: `${percent}%` }} />
              </div>
              <p className="mb-0">{event.registered} z {event.capacity} ({percent}%)</p>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Zapisz się</h2>
              {isFull
                ? <div className="alert alert-warning mb-0">Brak wolnych miejsc na to wydarzenie.</div>
                : <RegistrationForm onSubmit={handleRegister} />}
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Uczestnicy ({registrations.length})</h2>
              {registrations.length === 0 ? (
                <p className="text-secondary mb-0">Nikt jeszcze się nie zapisał.</p>
              ) : (
                <ul className="list-group list-group-flush" aria-label="Lista uczestników">
                  {registrations.map((r) => (
                    <li key={r.id} className="list-group-item d-flex justify-content-between align-items-center px-0">
                      <span>
                        <strong>{r.name}</strong>
                        <span className="text-secondary small d-block d-sm-inline ms-sm-2">{r.email}</span>
                      </span>
                      <button type="button" className="btn btn-sm btn-outline-danger"
                        onClick={() => setConfirm({ type: 'registration', item: r })}>
                        Wypisz
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={confirm !== null}
        title={confirm?.type === 'event' ? 'Usunąć wydarzenie?' : 'Wypisać uczestnika?'}
        message={
          confirm?.type === 'event'
            ? `Wydarzenie „${event.title}” i wszystkie zapisy zostaną trwale usunięte.`
            : confirm && `${confirm.item.name} zostanie wypisany(-a) z wydarzenia.`
        }
        confirmLabel={confirm?.type === 'event' ? 'Tak, usuń' : 'Tak, wypisz'}
        busy={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
