// Funkcje pomocnicze dla testów.
import { expect } from '@playwright/test';

// Unikalny tytuł – testy nie zależą od tego, co już jest w bazie.
export function uniqueTitle(prefix) {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export const validEvent = (overrides = {}) => ({
  title: uniqueTitle('Wydarzenie testowe'),
  description: 'Opis utworzony w teście.',
  location: 'Sala testowa',
  date: '2027-06-15T10:00',
  capacity: 10,
  ...overrides,
});

// Szybkie przygotowanie danych przez API (bez klikania w interfejsie).
export async function createEventViaApi(request, overrides = {}) {
  const response = await request.post('/api/events', { data: validEvent(overrides) });
  expect(response.status()).toBe(201);
  return response.json();
}
