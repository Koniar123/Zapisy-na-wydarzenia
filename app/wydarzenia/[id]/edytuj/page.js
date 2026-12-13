'use client';
// Edycja wydarzenia: pobranie danych -> formularz -> PUT /api/events/:id.
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import ErrorAlert from '@/components/ErrorAlert';
import EventForm from '@/components/EventForm';
import LoadingSpinner from '@/components/LoadingSpinner';
import { apiFetch } from '@/lib/api-client';
import { showToast } from '@/lib/toast';

export default function EditEventPage() {
  const { id } = useParams();
  const router = useRouter();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEvent(await apiFetch(`/api/events/${id}`));
    } catch (err) {
      setError(err.status === 404 || err.status === 400 ? 'Nie znaleziono wydarzenia.' : err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleUpdate(values) {
    await apiFetch(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(values) });
    showToast('Zapisano zmiany.');
    router.push(`/wydarzenia/${id}`);
  }

  if (loading) return <LoadingSpinner text="Ładowanie wydarzenia…" />;
  if (error) {
    return (
      <>
        <ErrorAlert message={error} onRetry={error === 'Nie znaleziono wydarzenia.' ? undefined : load} />
        <Link href="/wydarzenia" className="btn btn-primary">Wróć do listy</Link>
      </>
    );
  }

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link href="/wydarzenia">Wydarzenia</Link></li>
          <li className="breadcrumb-item"><Link href={`/wydarzenia/${id}`}>{event.title}</Link></li>
          <li className="breadcrumb-item active" aria-current="page">Edycja</li>
        </ol>
      </nav>
      <h1 className="h3 mb-3">Edycja wydarzenia</h1>
      <EventForm
        initialValues={{
          title: event.title,
          description: event.description,
          location: event.location,
          date: event.date,
          capacity: String(event.capacity),
        }}
        submitLabel="Zapisz zmiany"
        onSubmit={handleUpdate}
        onCancel={() => router.push(`/wydarzenia/${id}`)}
      />
    </>
  );
}
