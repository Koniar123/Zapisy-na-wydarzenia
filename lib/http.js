// Pomocnicze funkcje dla route handlerów API.

// Błąd, który niesie ze sobą kod HTTP – rzucamy go w logice,
// a handleError zamienia go na odpowiedź JSON.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function json(data, status = 200) {
  return Response.json(data, { status });
}

export function noContent() {
  return new Response(null, { status: 204 });
}

// Odczyt body żądania. Uszkodzony JSON -> 400 zamiast błędu 500.
export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, 'Treść żądania musi być poprawnym JSON-em.');
  }
}

// Id z adresu (/api/events/15) musi być dodatnią liczbą całkowitą.
export function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, 'Niepoprawny identyfikator.');
  }
  return id;
}

// Jedno miejsce, w którym błędy zamieniane są na odpowiedzi HTTP.
// Szczegóły nieoczekiwanych błędów trafiają tylko do logów serwera –
// użytkownik nie widzi np. treści zapytań SQL.
export function handleError(error) {
  if (error instanceof HttpError) {
    const body = { error: error.message };
    if (error.details) body.details = error.details;
    return json(body, error.status);
  }
  console.error(error);
  return json({ error: 'Wewnętrzny błąd serwera.' }, 500);
}
