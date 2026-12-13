// Warstwa dostępu do danych: wszystkie zapytania SQL w jednym miejscu.
// Każde zapytanie używa parametrów (?) – wartości od użytkownika nigdy nie są
// wklejane do tekstu SQL, co chroni przed SQL injection.
import { getDb } from './db.js';
import { HttpError } from './http.js';

// Dozwolone kolumny sortowania (biała lista). Nazwy kolumn nie mogą być
// parametrami (?), więc wartość z adresu musi trafić na tę listę.
const SORT_COLUMNS = { date: 'e.date', title: 'e.title', capacity: 'e.capacity' };

const EVENT_SELECT = `
  SELECT e.id, e.title, e.description, e.location, e.date, e.capacity, e.created_at,
         (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered
  FROM events e`;

// Bieżąca data w tym samym formacie co w bazie (RRRR-MM-DDTGG:MM).
function nowLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Lista wydarzeń z wyszukiwaniem, filtrowaniem, sortowaniem i stronicowaniem.
 */
export function listEvents({ q = '', when = 'all', sort = 'date', order = 'asc', page = 1, limit = 10 } = {}) {
  const db = getDb();
  const where = [];
  const params = [];

  if (q) {
    where.push('(e.title LIKE ? OR e.location LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (when === 'upcoming') {
    where.push('e.date >= ?');
    params.push(nowLocal());
  } else if (when === 'past') {
    where.push('e.date < ?');
    params.push(nowLocal());
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sortColumn = SORT_COLUMNS[sort] || SORT_COLUMNS.date;
  const sortOrder = order === 'desc' ? 'DESC' : 'ASC';

  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM events e ${whereSql}`).get(...params);
  const data = db
    .prepare(`${EVENT_SELECT} ${whereSql} ORDER BY ${sortColumn} ${sortOrder}, e.id ASC LIMIT ? OFFSET ?`)
    .all(...params, limit, (page - 1) * limit);

  return {
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export function getEvent(id) {
  return getDb().prepare(`${EVENT_SELECT} WHERE e.id = ?`).get(id) ?? null;
}

export function createEvent({ title, description, location, date, capacity }) {
  const result = getDb()
    .prepare('INSERT INTO events (title, description, location, date, capacity) VALUES (?, ?, ?, ?, ?)')
    .run(title, description, location, date, capacity);
  return getEvent(Number(result.lastInsertRowid));
}

/** Zwraca zaktualizowane wydarzenie albo null, gdy nie istnieje. */
export function updateEvent(id, { title, description, location, date, capacity }) {
  const existing = getEvent(id);
  if (!existing) return null;
  if (capacity < existing.registered) {
    throw new HttpError(
      409,
      `Nie można zmniejszyć liczby miejsc poniżej liczby zapisanych osób (${existing.registered}).`
    );
  }
  getDb()
    .prepare('UPDATE events SET title = ?, description = ?, location = ?, date = ?, capacity = ? WHERE id = ?')
    .run(title, description, location, date, capacity, id);
  return getEvent(id);
}

/** true – usunięto, false – nie było takiego wydarzenia. Zapisy usuwa ON DELETE CASCADE. */
export function deleteEvent(id) {
  return getDb().prepare('DELETE FROM events WHERE id = ?').run(id).changes > 0;
}

// ----- Zapisy (drugi zasób, powiązany z wydarzeniem) -----

export function listRegistrations(eventId) {
  return getDb()
    .prepare('SELECT id, event_id, name, email, created_at FROM registrations WHERE event_id = ? ORDER BY id')
    .all(eventId);
}

export function createRegistration(eventId, { name, email }) {
  const event = getEvent(eventId);
  if (!event) throw new HttpError(404, 'Nie znaleziono wydarzenia.');
  if (event.registered >= event.capacity) {
    throw new HttpError(409, 'Brak wolnych miejsc na to wydarzenie.');
  }
  const db = getDb();
  const duplicate = db
    .prepare('SELECT 1 FROM registrations WHERE event_id = ? AND email = ?')
    .get(eventId, email);
  if (duplicate) {
    throw new HttpError(409, 'Ta osoba jest już zapisana na to wydarzenie.');
  }
  const result = db
    .prepare('INSERT INTO registrations (event_id, name, email) VALUES (?, ?, ?)')
    .run(eventId, name, email);
  return db
    .prepare('SELECT id, event_id, name, email, created_at FROM registrations WHERE id = ?')
    .get(Number(result.lastInsertRowid));
}

export function deleteRegistration(id) {
  return getDb().prepare('DELETE FROM registrations WHERE id = ?').run(id).changes > 0;
}
