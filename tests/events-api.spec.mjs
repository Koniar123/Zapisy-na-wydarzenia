// Testy API REST – wysyłamy żądania HTTP bez przeglądarki (fixture `request`).
import { expect, test } from '@playwright/test';
import { createEventViaApi, validEvent } from './helpers.mjs';

test.describe('API – /api/events', () => {
  test('pełny CRUD: utworzenie, odczyt, edycja, usunięcie', async ({ request }) => {
    const created = await createEventViaApi(request);
    expect(created).toMatchObject({ capacity: 10, registered: 0 });

    const read = await request.get(`/api/events/${created.id}`);
    expect(read.status()).toBe(200);
    expect((await read.json()).title).toBe(created.title);

    const updated = await request.put(`/api/events/${created.id}`, {
      data: validEvent({ title: 'Po edycji', capacity: 5 }),
    });
    expect(updated.status()).toBe(200);
    expect(await updated.json()).toMatchObject({ title: 'Po edycji', capacity: 5 });

    const removed = await request.delete(`/api/events/${created.id}`);
    expect(removed.status()).toBe(204);

    const afterDelete = await request.get(`/api/events/${created.id}`);
    expect(afterDelete.status()).toBe(404);
  });

  test('odrzuca niepoprawne dane kodem 400 z opisem błędów (scenariusz negatywny)', async ({ request }) => {
    const response = await request.post('/api/events', {
      data: { title: 'x', location: '', date: 'jutro', capacity: -5 },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Niepoprawne dane wydarzenia.');
    expect(Object.keys(body.details)).toEqual(
      expect.arrayContaining(['title', 'location', 'date', 'capacity'])
    );
  });

  test('zwraca 404 dla nieistniejącego wydarzenia', async ({ request }) => {
    const response = await request.get('/api/events/999999');
    expect(response.status()).toBe(404);
    expect((await response.json()).error).toBe('Nie znaleziono wydarzenia.');
  });

  test('nie pozwala zapisać się na pełne wydarzenie (409)', async ({ request }) => {
    const event = await createEventViaApi(request, { capacity: 1 });
    const url = `/api/events/${event.id}/registrations`;

    const first = await request.post(url, { data: { name: 'Jan Kowalski', email: 'jan@example.com' } });
    expect(first.status()).toBe(201);

    const second = await request.post(url, { data: { name: 'Ewa Nowak', email: 'ewa@example.com' } });
    expect(second.status()).toBe(409);
    expect((await second.json()).error).toBe('Brak wolnych miejsc na to wydarzenie.');
  });

  test('lista obsługuje wyszukiwanie i stronicowanie', async ({ request }) => {
    const response = await request.get('/api/events?limit=2&page=1&sort=title');
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.data.length).toBeLessThanOrEqual(2);
    expect(body.pagination).toMatchObject({ page: 1, limit: 2 });
  });
});
