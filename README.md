# Zapisy na wydarzenia

Aplikacja webowa do zapisów na wydarzenia i szkolenia. Projekt zaliczeniowy z przedmiotu *Frameworki programowania*.

## 1. Opis projektu

**Dla kogo:** dla organizatorów szkoleń, warsztatów i spotkań w małej firmie lub na uczelni, a także dla osób, które chcą się na nie zapisać.

**Problem:** zapisy prowadzone w mailach i arkuszach szybko się rozjeżdżają. Nie wiadomo, ile zostało miejsc, a te same osoby zapisują się dwa razy. Aplikacja zbiera wydarzenia, listy uczestników i limity miejsc w jednym miejscu.

**Najważniejsze funkcje:**

- dodawanie, przeglądanie, edycja i usuwanie wydarzeń (pełny CRUD),
- zapisywanie i wypisywanie uczestników (drugi zasób powiązany z wydarzeniem),
- blokada zapisu po wyczerpaniu miejsc i blokada podwójnego zapisu tego samego adresu e-mail,
- wyszukiwanie po tytule i miejscu, filtr nadchodzących i zakończonych wydarzeń, sortowanie i stronicowanie,
- walidacja danych w formularzach i niezależnie na serwerze,
- potwierdzenie przed usunięciem, powiadomienia o zapisaniu zmian, komunikaty ładowania i błędów,
- responsywny interfejs, który działa na komputerze i na telefonie.

## 2. Wykorzystane frameworki

| Nazwa | Wersja | Kategoria | Rola w projekcie | Wykorzystane elementy |
|---|---|---|---|---|
| **Next.js** | 15.5 | A – framework aplikacji | Cała aplikacja: strony, nawigacja i API REST w jednym projekcie | App Router (routing oparty na plikach), strona dynamiczna `[id]`, route handlers (`app/api/**/route.js`) jako API REST, komponenty serwerowe i klienckie, `next/link`, `useRouter`, `useParams`, nagłówki bezpieczeństwa w `next.config.mjs`, `next build` / `next start` |
| **Bootstrap** | 5.3 | B – framework UI | Wygląd, układ i responsywność | Siatka (`container`, `row`, `col-*`), komponenty: navbar, card, form (`is-invalid`, `invalid-feedback`), alert, badge, modal, toast, pagination, breadcrumb, progress, spinner, list-group; motyw zmieniony przez zmienne CSS `--bs-*` |
| **Playwright** | 1.55 | C – framework testowy | Automatyczne testy aplikacji | 7 testów end-to-end interfejsu w Chromium i 5 testów API przez fixture `request`; `webServer`, który sam buduje i uruchamia aplikację; raport HTML |

Inne użyte elementy: **React 19** (biblioteka, na której opiera się Next.js) i **SQLite** przez wbudowany w Node.js moduł `node:sqlite`.

## 3. Wymagania

- **Node.js 22.13 lub nowszy** (najlepiej aktualna wersja LTS 22 albo 24). Projekt korzysta z wbudowanego modułu `node:sqlite`.
- npm (instaluje się razem z Node.js).

Wersję sprawdzisz poleceniem `node -v`.

## 4. Instalacja i uruchomienie

```bash
# 1. Instalacja zależności
npm install

# 2. Konfiguracja – skopiuj plik z przykładowymi zmiennymi
cp .env.example .env          # Windows (PowerShell): Copy-Item .env.example .env

# 3a. Tryb deweloperski (http://localhost:3000)
npm run dev

# 3b. Wersja produkcyjna
npm run build
npm run start
```

Baza danych (`data/app.db`) tworzy się sama przy pierwszym żądaniu. Przy pustej bazie dodawane są 4 przykładowe wydarzenia.

### Zmienne środowiskowe (`.env.example`)

| Zmienna | Opis | Domyślnie |
|---|---|---|
| `DB_PATH` | Ścieżka do pliku bazy SQLite (względem katalogu projektu) | `data/app.db` |
| `SEED_DEMO_DATA` | Czy przy pustej bazie dodać przykładowe wydarzenia (`true`/`false`) | `true` |

Plik `.env` jest w `.gitignore` i nie trafia do repozytorium.

## 5. Uruchomienie testów

```bash
npx playwright install chromium   # jednorazowo – pobiera przeglądarkę testową
npm test                          # buduje aplikację, uruchamia ją na porcie 3100 i wykonuje testy
npm run test:report               # raport HTML z ostatniego uruchomienia
```

Testy korzystają z osobnej bazy (`data/test.db`) i osobnego katalogu builda (`.next-test`), więc nie zmieniają danych z trybu deweloperskiego.

**Testowane scenariusze (12 testów):**

| Plik | Test | Typ |
|---|---|---|
| `events-ui.spec.mjs` | strona główna prowadzi do listy wydarzeń | nawigacja |
| | dodanie nowego wydarzenia przez formularz | CRUD – create |
| | formularz nie wysyła niepoprawnych danych i pokazuje błędy | **negatywny** |
| | edycja istniejącego wydarzenia | CRUD – update |
| | usunięcie wydarzenia po potwierdzeniu | CRUD – delete |
| | zapis uczestnika i blokada po wyczerpaniu miejsc | reguła biznesowa |
| | wyszukiwarka filtruje listę wydarzeń | wyszukiwanie |
| `events-api.spec.mjs` | pełny CRUD: utworzenie, odczyt, edycja, usunięcie | API |
| | odrzuca niepoprawne dane kodem 400 z opisem błędów | **negatywny** |
| | zwraca 404 dla nieistniejącego wydarzenia | **negatywny** |
| | nie pozwala zapisać się na pełne wydarzenie (409) | **negatywny** |
| | lista obsługuje wyszukiwanie i stronicowanie | API |

Testy uruchamiają się też automatycznie po każdym pushu (GitHub Actions, plik `.github/workflows/tests.yml`).

## 6. API

Bazowy adres: `http://localhost:3000/api`. Dane wysyłane i zwracane są w formacie JSON.

| Metoda | Endpoint | Opis | Kody odpowiedzi |
|---|---|---|---|
| GET | `/api/events` | Lista wydarzeń | 200 |
| POST | `/api/events` | Dodanie wydarzenia | 201, 400 |
| GET | `/api/events/:id` | Jedno wydarzenie | 200, 400, 404 |
| PUT | `/api/events/:id` | Edycja wydarzenia | 200, 400, 404, 409 |
| DELETE | `/api/events/:id` | Usunięcie wydarzenia (razem z zapisami) | 204, 400, 404 |
| GET | `/api/events/:id/registrations` | Lista uczestników wydarzenia | 200, 404 |
| POST | `/api/events/:id/registrations` | Zapis uczestnika | 201, 400, 404, 409 |
| DELETE | `/api/registrations/:id` | Wypisanie uczestnika | 204, 404 |

**Parametry `GET /api/events`:**

| Parametr | Opis | Domyślnie |
|---|---|---|
| `q` | szukana fraza w tytule lub miejscu | – |
| `when` | `all`, `upcoming` (nadchodzące) albo `past` (zakończone) | `all` |
| `sort` | `date`, `title` albo `capacity` | `date` |
| `order` | `asc` albo `desc` | `asc` |
| `page` | numer strony | `1` |
| `limit` | liczba wyników na stronie (maks. 50) | `10` |

**Pole wydarzenia:** `title` (3–100 znaków), `description` (opcjonalny, do 1000 znaków), `location` (2–100 znaków), `date` (`RRRR-MM-DDTGG:MM`), `capacity` (liczba całkowita 1–1000).

### Przykład: dodanie wydarzenia

```http
POST /api/events
Content-Type: application/json

{
  "title": "Warsztaty z Next.js",
  "description": "Budowa API REST",
  "location": "Sala 101",
  "date": "2027-03-10T10:00",
  "capacity": 20
}
```

Odpowiedź `201 Created`:

```json
{
  "id": 5,
  "title": "Warsztaty z Next.js",
  "description": "Budowa API REST",
  "location": "Sala 101",
  "date": "2027-03-10T10:00",
  "capacity": 20,
  "created_at": "2026-12-13 10:16:51",
  "registered": 0
}
```

### Przykład: niepoprawne dane

```http
POST /api/events
Content-Type: application/json

{ "title": "x", "capacity": 0 }
```

Odpowiedź `400 Bad Request`:

```json
{
  "error": "Niepoprawne dane wydarzenia.",
  "details": {
    "title": "Tytuł musi mieć od 3 do 100 znaków.",
    "location": "Miejsce musi mieć od 2 do 100 znaków.",
    "date": "Podaj poprawną datę i godzinę.",
    "capacity": "Liczba miejsc musi być liczbą całkowitą od 1 do 1000."
  }
}
```

### Przykład: lista z wyszukiwaniem

`GET /api/events?q=next&sort=date&order=asc&page=1&limit=10` zwraca `200 OK`:

```json
{
  "data": [ { "id": 1, "title": "Warsztaty z Next.js", "registered": 3, "capacity": 20, "...": "..." } ],
  "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

## 7. Bezpieczeństwo

**Zastosowane zabezpieczenia:**

- **Walidacja po stronie serwera.** Każde żądanie POST i PUT przechodzi przez `lib/validation.js`, niezależnie od walidacji w formularzu. Niepoprawne dane dostają odpowiedź 400, a uszkodzony JSON też 400 (nie 500).
- **Ochrona przed SQL injection.** Wszystkie zapytania używają parametrów `?`. Kolumna sortowania jest wybierana z białej listy.
- **Ochrona przed XSS.** React escapuje wszystkie wyświetlane dane, a projekt nie używa `dangerouslySetInnerHTML`.
- **Konfiguracja w zmiennych środowiskowych.** Plik `.env` jest w `.gitignore`, a w repozytorium jest tylko `.env.example`. Repozytorium nie zawiera haseł ani kluczy.
- **Bezpieczna obsługa błędów.** Nieoczekiwane błędy trafiają do logów serwera, a użytkownik widzi tylko ogólny komunikat bez szczegółów technicznych.
- **Nagłówki bezpieczeństwa:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (ochrona przed clickjackingiem), `Referrer-Policy`.
- **Integralność danych w bazie:** klucz obcy z `ON DELETE CASCADE`, unikalna para `(event_id, email)`, warunek `CHECK (capacity > 0)`.

**Audyt zależności (`npm audit`):**

> Uzupełnij po uruchomieniu `npm audit` na swoim komputerze, na przykład:
>
> `found 0 vulnerabilities` – brak znanych podatności w zależnościach. Projekt ma tylko 4 zależności produkcyjne (next, react, react-dom, bootstrap), co ogranicza powierzchnię ataku. Wersje Next.js i React ustawiono na wydania zawierające poprawki znanych luk bezpieczeństwa.
>
> Jeśli audyt coś znajdzie: uruchom `npm audit fix`, a w README opisz, czego dotyczyła podatność i czy wpływa na aplikację (np. dotyczy tylko narzędzi deweloperskich).

## 8. Zrzuty ekranu

> Dodaj 2–3 zrzuty do katalogu `docs/screenshots/` i podmień poniższe linki.
> Widok telefonu: w Chrome F12 → ikona telefonu (Ctrl+Shift+M) → np. iPhone 12.

| Lista wydarzeń | Szczegóły wydarzenia | Widok na telefonie |
|---|---|---|
| ![Lista](docs/screenshots/lista.png) | ![Szczegóły](docs/screenshots/szczegoly.png) | ![Telefon](docs/screenshots/telefon.png) |

## Strony aplikacji

| Adres | Opis |
|---|---|
| `/` | Strona główna: opis aplikacji i przejście do listy |
| `/wydarzenia` | Lista wydarzeń: wyszukiwarka, filtr, sortowanie, stronicowanie, usuwanie z potwierdzeniem |
| `/wydarzenia/nowe` | Formularz dodawania wydarzenia z walidacją |
| `/wydarzenia/[id]` | Strona dynamiczna ze szczegółami wydarzenia, liczbą zajętych miejsc, formularzem zapisu i listą uczestników |
| `/wydarzenia/[id]/edytuj` | Formularz edycji wydarzenia |

## Struktura projektu

```
app/
  layout.js                  wspólny układ (navbar, stopka, powiadomienia)
  page.js                    strona główna
  wydarzenia/…               strony aplikacji (lista, nowe, [id], [id]/edytuj)
  api/…/route.js             API REST (route handlers)
components/                  komponenty wielokrotnego użytku
lib/
  db.js                      połączenie z SQLite i schemat bazy
  events.js                  zapytania SQL (warstwa dostępu do danych)
  validation.js              reguły walidacji (wspólne dla UI i API)
  http.js                    pomocnicze funkcje API (błędy, kody HTTP)
  api-client.js              wywołania API z przeglądarki
tests/                       testy Playwright
```
**Audyt zależności (`npm audit`, 13.12.2026):** 2 podatności (1 moderate, 1 high), obie w pakiecie **PostCSS** (≤ 8.5.22), który jest zależnością wewnętrzną Next.js 15.

- Dotyczą przetwarzania plików CSS i map źródeł (XSS w wyniku stringify, odczyt plików przez `sourceMappingURL`).
- PostCSS działa tylko **podczas budowania** aplikacji i przetwarza wyłącznie nasze pliki (Bootstrap i `globals.css`). Użytkownik nie może przesłać własnego CSS, więc podatności nie da się wykorzystać przez działającą aplikację.
- `npm audit fix --force` proponuje aktualizację do Next.js 16, czyli zmianę łamiącą zgodność (major). Na tym etapie projektu jej nie wykonujemy. Planowana jest aktualizacja do Next.js 16 po sprawdzeniu zgodności testami Playwright.

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
npx playwright install chromium
npm test