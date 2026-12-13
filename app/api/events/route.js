// /api/events
//   GET  – lista wydarzeń (wyszukiwanie, filtr, sortowanie, stronicowanie)
//   POST – dodanie wydarzenia
import { createEvent, listEvents } from '../../../lib/events.js';
import { handleError, HttpError, json, readJson } from '../../../lib/http.js';
import { validateEvent } from '../../../lib/validation.js';

function positiveInt(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams;
    const result = listEvents({
      q: (params.get('q') || '').trim().slice(0, 100),
      when: params.get('when') || 'all',
      sort: params.get('sort') || 'date',
      order: params.get('order') || 'asc',
      page: positiveInt(params.get('page'), 1),
      limit: Math.min(positiveInt(params.get('limit'), 10), 50),
    });
    return json(result);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request) {
  try {
    const body = await readJson(request);
    const { valid, errors, value } = validateEvent(body);
    if (!valid) throw new HttpError(400, 'Niepoprawne dane wydarzenia.', errors);
    return json(createEvent(value), 201);
  } catch (error) {
    return handleError(error);
  }
}
