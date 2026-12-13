// Funkcja do wywołań API z przeglądarki. Ujednolica obsługę błędów:
// odpowiedź z kodem 4xx/5xx zamieniana jest na wyjątek z komunikatem z API.
export async function apiFetch(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Brak połączenia z serwerem. Spróbuj ponownie.');
  }

  if (response.status === 204) return null;

  let body = null;
  try {
    body = await response.json();
  } catch {
    // brak treści JSON – obsłużymy niżej
  }

  if (!response.ok) {
    const error = new Error(body?.error || `Błąd serwera (${response.status}).`);
    error.status = response.status;
    error.details = body?.details;
    throw error;
  }
  return body;
}
