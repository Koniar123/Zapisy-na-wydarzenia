// Odznaka z liczbą zajętych miejsc (komponent Bootstrap "badge").
// Kolor zależy od zapełnienia: zielony / żółty (ostatnie miejsca) / czerwony.
export default function SeatsBadge({ registered, capacity }) {
  const free = capacity - registered;
  let variant = 'success';
  if (free <= 0) variant = 'danger';
  else if (free <= Math.max(1, Math.floor(capacity * 0.2))) variant = 'warning';

  return (
    <span className={`badge text-bg-${variant}`}>
      {free <= 0 ? 'Brak miejsc' : `Wolne: ${free}`} ({registered}/{capacity})
    </span>
  );
}
