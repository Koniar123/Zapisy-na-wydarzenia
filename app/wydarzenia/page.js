'use client';
// Lista wydarzeń: pobieranie z API, wyszukiwanie, filtr, sortowanie,
// stronicowanie i usuwanie z potwierdzeniem.
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import ConfirmModal from '@/components/ConfirmModal';
import ErrorAlert from '@/components/ErrorAlert';
import EventCard from '@/components/EventCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import Pagination from '@/components/Pagination';
import { apiFetch } from '@/lib/api-client';
import { showToast } from '@/lib/toast';

const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { value: 'date:asc', label: 'Data – od najbliższej' },
  { value: 'date:desc', label: 'Data – od najdalszej' },
  { value: 'title:asc', label: 'Tytuł A–Z' },
  { value: 'capacity:desc', label: 'Najwięcej miejsc' },
];

export default function EventsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [when, setWhen] = useState('all');
  const [sort, setSort] = useState('date:asc');
  const [page, setPage] = useState(1);

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Wyszukiwanie z opóźnieniem 300 ms – nie wysyłamy żądania po każdej literze.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    const [sortField, order] = sort.split(':');
    const params = new URLSearchParams({ q: search, when, sort: sortField, order, page: String(page), limit: String(PAGE_SIZE) });
    try {
      const result = await apiFetch(`/api/events?${params}`);
      setEvents(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, when, sort, page]);

  // Ponowne pobranie danych po każdej zmianie filtrów lub strony.
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/api/events/${toDelete.id}`, { method: 'DELETE' });
      showToast(`Usunięto wydarzenie „${toDelete.title}”.`);
      setToDelete(null);
      // Jeśli usunęliśmy ostatni element na stronie, cofamy się o stronę.
      if (events.length === 1 && page > 1) setPage(page - 1);
      else await loadEvents(); // odświeżenie listy po zmianie
    } catch (err) {
      showToast(err.message, 'danger');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Wydarzenia</h1>
        <Link href="/wydarzenia/nowe" className="btn btn-primary">+ Dodaj wydarzenie</Link>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body row g-2">
          <div className="col-12 col-md-6">
            <label htmlFor="search" className="form-label small text-secondary mb-1">Szukaj</label>
            <input id="search" type="search" className="form-control" placeholder="Tytuł lub miejsce…"
              value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="when" className="form-label small text-secondary mb-1">Pokaż</label>
            <select id="when" className="form-select" value={when}
              onChange={(e) => { setWhen(e.target.value); setPage(1); }}>
              <option value="all">Wszystkie</option>
              <option value="upcoming">Nadchodzące</option>
              <option value="past">Zakończone</option>
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="sort" className="form-label small text-secondary mb-1">Sortuj</label>
            <select id="sort" className="form-select" value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={loadEvents} />

      {loading && <LoadingSpinner text="Ładowanie wydarzeń…" />}

      {!loading && !error && events.length === 0 && (
        <div className="alert alert-info">
          Brak wydarzeń spełniających kryteria. <Link href="/wydarzenia/nowe">Dodaj pierwsze wydarzenie</Link>.
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <>
          <p className="text-secondary small">Znaleziono: {pagination.total}</p>
          <div className="row g-3">
            {events.map((event) => (
              <div className="col-12 col-sm-6 col-lg-4" key={event.id}>
                <EventCard event={event} onDelete={setToDelete} />
              </div>
            ))}
          </div>
          <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmModal
        show={toDelete !== null}
        title="Usunąć wydarzenie?"
        message={toDelete && `Wydarzenie „${toDelete.title}” i wszystkie zapisy zostaną trwale usunięte.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
