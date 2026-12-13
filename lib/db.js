// Połączenie z bazą SQLite.
// Używamy wbudowanego w Node.js modułu `node:sqlite` (Node >= 22.13),
// więc projekt nie potrzebuje dodatkowej biblioteki z kodem natywnym.
import fs from 'node:fs';
import path from 'node:path';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    location    TEXT    NOT NULL,
    date        TEXT    NOT NULL,              -- RRRR-MM-DDTGG:MM
    capacity    INTEGER NOT NULL CHECK (capacity > 0),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id   INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    UNIQUE (event_id, email)
  );
`;

const DEMO_EVENTS = [
  ['Warsztaty z Next.js', 'Budowa aplikacji z API REST i routingiem opartym na plikach.', 'Sala 101', '2027-03-10T10:00', 20],
  ['Szkolenie BHP dla nowych pracowników', 'Obowiązkowe szkolenie wstępne.', 'Sala konferencyjna A', '2027-03-15T09:00', 30],
  ['Meetup: testy end-to-end', 'Playwright w praktyce – pokaz na żywo i dyskusja.', 'Online (Teams)', '2027-04-02T17:30', 50],
  ['Kurs pierwszej pomocy', 'Zajęcia praktyczne w małej grupie.', 'Sala 12', '2027-04-20T12:00', 8],
];

function openDatabase() {
  if (typeof process.getBuiltinModule !== 'function') {
    throw new Error('Aplikacja wymaga Node.js w wersji 22.13 lub nowszej (moduł node:sqlite).');
  }
  // getBuiltinModule zamiast zwykłego importu – bundler Next.js nie próbuje
  // wtedy dołączać tego modułu do paczki, tylko bierze go prosto z Node.js.
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');

  const file = path.resolve(process.cwd(), process.env.DB_PATH || 'data/app.db');
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON;');   // wymusza relację events -> registrations
  db.exec('PRAGMA journal_mode = WAL;');  // lepsza praca przy wielu żądaniach
  db.exec(SCHEMA);

  const seed = process.env.SEED_DEMO_DATA !== 'false';
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM events').get();
  if (seed && count === 0) {
    const insert = db.prepare(
      'INSERT INTO events (title, description, location, date, capacity) VALUES (?, ?, ?, ?, ?)'
    );
    for (const row of DEMO_EVENTS) insert.run(...row);
  }
  return db;
}

// Jedno połączenie na cały proces. W trybie dev Next.js przeładowuje moduły,
// dlatego trzymamy je w globalThis, żeby nie otwierać bazy przy każdej zmianie.
export function getDb() {
  if (!globalThis.__appDb) {
    globalThis.__appDb = openDatabase();
  }
  return globalThis.__appDb;
}
