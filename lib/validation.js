// Wspólne reguły walidacji – używane ZARÓWNO w formularzach (przeglądarka),
// jak i w API (serwer). Dzięki temu komunikaty są takie same, ale serwer
// i tak sprawdza dane niezależnie – walidację w przeglądarce da się obejść
// (np. wysyłając żądanie przez curl lub Postmana).

export const LIMITS = {
  titleMin: 3,
  titleMax: 100,
  descriptionMax: 1000,
  locationMin: 2,
  locationMax: 100,
  capacityMin: 1,
  capacityMax: 1000,
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
};

// Zwraca przycięty tekst albo pusty napis, jeśli wartość nie jest tekstem
// (np. ktoś wysłał w JSON-ie liczbę lub obiekt zamiast tekstu).
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Format z pola <input type="datetime-local">: RRRR-MM-DDTGG:MM
const DATE_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

function isValidDateTime(value) {
  const match = DATE_TIME_PATTERN.exec(value);
  if (!match) return false;
  const [, y, m, d, hh, mm] = match.map(Number);
  const date = new Date(y, m - 1, d, hh, mm);
  // Odrzuca daty typu 2027-02-30, które Date "przesunąłby" na marzec.
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d &&
    date.getHours() === hh &&
    date.getMinutes() === mm
  );
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Walidacja wydarzenia.
 * @returns {{ valid: boolean, errors: Record<string,string>, value: object }}
 */
export function validateEvent(input) {
  const data = input && typeof input === 'object' ? input : {};
  const errors = {};

  const title = text(data.title);
  if (title.length < LIMITS.titleMin || title.length > LIMITS.titleMax) {
    errors.title = `Tytuł musi mieć od ${LIMITS.titleMin} do ${LIMITS.titleMax} znaków.`;
  }

  const description = text(data.description);
  if (description.length > LIMITS.descriptionMax) {
    errors.description = `Opis może mieć maksymalnie ${LIMITS.descriptionMax} znaków.`;
  }

  const location = text(data.location);
  if (location.length < LIMITS.locationMin || location.length > LIMITS.locationMax) {
    errors.location = `Miejsce musi mieć od ${LIMITS.locationMin} do ${LIMITS.locationMax} znaków.`;
  }

  const date = text(data.date);
  if (!isValidDateTime(date)) {
    errors.date = 'Podaj poprawną datę i godzinę.';
  }

  const rawCapacity = data.capacity;
  const capacity = rawCapacity === '' || rawCapacity === null ? NaN : Number(rawCapacity);
  if (
    !Number.isInteger(capacity) ||
    capacity < LIMITS.capacityMin ||
    capacity > LIMITS.capacityMax
  ) {
    errors.capacity = `Liczba miejsc musi być liczbą całkowitą od ${LIMITS.capacityMin} do ${LIMITS.capacityMax}.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { title, description, location, date, capacity },
  };
}

/**
 * Walidacja zapisu uczestnika na wydarzenie.
 */
export function validateRegistration(input) {
  const data = input && typeof input === 'object' ? input : {};
  const errors = {};

  const name = text(data.name);
  if (name.length < LIMITS.nameMin || name.length > LIMITS.nameMax) {
    errors.name = `Imię i nazwisko musi mieć od ${LIMITS.nameMin} do ${LIMITS.nameMax} znaków.`;
  }

  const email = text(data.email).toLowerCase();
  if (email.length > LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Podaj poprawny adres e-mail.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { name, email },
  };
}
