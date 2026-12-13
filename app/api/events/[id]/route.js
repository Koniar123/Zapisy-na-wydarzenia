// /api/events/:id
//   GET    – jedno wydarzenie
//   PUT    – edycja wydarzenia (pełna aktualizacja)
//   DELETE – usunięcie wydarzenia (razem z zapisami)
import { deleteEvent, getEvent, updateEvent } from '../../../../lib/events.js';
import { handleError, HttpError, json, noContent, parseId, readJson } from '../../../../lib/http.js';
import { validateEvent } from '../../../../lib/validation.js';

const NOT_FOUND = 'Nie znaleziono wydarzenia.';

// W Next.js 15 `params` jest obietnicą (Promise), dlatego używamy await.
export async function GET(request, { params }) {
  try {
    const id = parseId((await params).id);
    const event = getEvent(id);
    if (!event) throw new HttpError(404, NOT_FOUND);
    return json(event);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request, { params }) {
  try {
    const id = parseId((await params).id);
    const body = await readJson(request);
    const { valid, errors, value } = validateEvent(body);
    if (!valid) throw new HttpError(400, 'Niepoprawne dane wydarzenia.', errors);
    const updated = updateEvent(id, value);
    if (!updated) throw new HttpError(404, NOT_FOUND);
    return json(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!deleteEvent(id)) throw new HttpError(404, NOT_FOUND);
    return noContent();
  } catch (error) {
    return handleError(error);
  }
}
