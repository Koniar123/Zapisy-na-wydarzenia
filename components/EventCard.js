// Karta wydarzenia na liście (komponent Bootstrap "card").
// Komponent wielokrotnego użytku – dostaje dane i funkcję usuwania z rodzica.
import Link from 'next/link';
import { formatDate } from '@/lib/format';
import SeatsBadge from './SeatsBadge';

export default function EventCard({ event, onDelete }) {
  return (
    <div className="card h-100 shadow-sm event-card">
      <div className="card-body d-flex flex-column">
        <h2 className="card-title h5">{event.title}</h2>
        <p className="card-subtitle text-secondary small mb-2">
          {formatDate(event.date)} · {event.location}
        </p>
        <div className="mb-3">
          <SeatsBadge registered={event.registered} capacity={event.capacity} />
        </div>
        {event.description && <p className="card-text text-truncate-3">{event.description}</p>}
        <div className="mt-auto d-flex flex-wrap gap-2">
          <Link href={`/wydarzenia/${event.id}`} className="btn btn-sm btn-primary">Szczegóły</Link>
          <Link href={`/wydarzenia/${event.id}/edytuj`} className="btn btn-sm btn-outline-secondary">Edytuj</Link>
          <button type="button" className="btn btn-sm btn-outline-danger ms-auto" onClick={() => onDelete(event)}>
            Usuń
          </button>
        </div>
      </div>
    </div>
  );
}
