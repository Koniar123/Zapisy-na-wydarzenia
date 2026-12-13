// /api/events/:id/registrations
//   GET  – lista osób zapisanych na wydarzenie
//   POST – zapis nowej osoby (409, gdy brak miejsc lub e-mail już zapisany)
import { createRegistration, getEvent, listRegistrations } from '../../../../../lib/events.js';
import { handleError, HttpError, json, parseId, readJson } from '../../../../../lib/http.js';
import { validateRegistration } from '../../../../../lib/validation.js';

export async function GET(request, { params }) {
  try {
    const eventId = parseId((await params).id);
    if (!getEvent(eventId)) throw new HttpError(404, 'Nie znaleziono wydarzenia.');
    return json(listRegistrations(eventId));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request, { params }) {
  try {
    const eventId = parseId((await params).id);
    const body = await readJson(request);
    const { valid, errors, value } = validateRegistration(body);
    if (!valid) throw new HttpError(400, 'Niepoprawne dane zapisu.', errors);
    return json(createRegistration(eventId, value), 201);
  } catch (error) {
    return handleError(error);
  }
}
