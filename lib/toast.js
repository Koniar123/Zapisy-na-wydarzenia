// Wyświetlenie powiadomienia (np. "Zapisano") z dowolnego miejsca aplikacji.
// Komponent <ToastContainer> w layoucie nasłuchuje tego zdarzenia. Layout nie
// znika przy przejściu na inną stronę, więc powiadomienie jest widoczne
// także po przekierowaniu (np. z formularza na stronę szczegółów).
export function showToast(message, variant = 'success') {
  window.dispatchEvent(new CustomEvent('app:toast', { detail: { message, variant } }));
}
