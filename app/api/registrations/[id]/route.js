// /api/registrations/:id
//   DELETE – wypisanie osoby z wydarzenia
import { deleteRegistration } from '../../../../lib/events.js';
import { handleError, HttpError, noContent, parseId } from '../../../../lib/http.js';

export async function DELETE(request, { params }) {
  try {
    const id = parseId((await params).id);
    if (!deleteRegistration(id)) throw new HttpError(404, 'Nie znaleziono zapisu.');
    return noContent();
  } catch (error) {
    return handleError(error);
  }
}
