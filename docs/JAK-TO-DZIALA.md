# Jak to działa – krok po kroku

Celem tego dokumentu jest to, żebyś umiał(a) wyjaśnić każdy plik, bo prowadzący może zapytać o dowolny fragment. Czytaj go z otwartym kodem obok.

## 1. Obraz całości

```
Przeglądarka (React, Bootstrap)            Serwer (Next.js)                 Baza
──────────────────────────────            ──────────────────               ─────
app/wydarzenia/page.js                     app/api/events/route.js
   │  fetch('/api/events?q=…')  ────────►     GET(): odczyt parametrów
   │                                           │
   │                                           ▼
   │                                       lib/events.js  listEvents()  ──► SQLite (data/app.db)
   │                                           │          SELECT … ?     ◄──
   │  ◄──────── JSON + kod 200  ────────────────┘
   ▼
setEvents(dane) → React rysuje karty <EventCard>
```

Next.js obsługuje w jednym projekcie dwie rzeczy:
- **strony** (`app/**/page.js`), które widzi użytkownik,
- **API REST** (`app/api/**/route.js`), które zwraca JSON.

Strony nie łączą się z bazą bezpośrednio. Zawsze wywołują API przez `fetch`, tak samo jak zrobiłaby to aplikacja mobilna.

## 2. Routing oparty na plikach

W Next.js (App Router) **ścieżka do pliku = adres URL**:

| Plik | Adres |
|---|---|
| `app/page.js` | `/` |
| `app/wydarzenia/page.js` | `/wydarzenia` |
| `app/wydarzenia/nowe/page.js` | `/wydarzenia/nowe` |
| `app/wydarzenia/[id]/page.js` | `/wydarzenia/15`, `/wydarzenia/7` … (**strona dynamiczna**) |
| `app/wydarzenia/[id]/edytuj/page.js` | `/wydarzenia/15/edytuj` |
| `app/api/events/route.js` | `/api/events` |
| `app/api/events/[id]/route.js` | `/api/events/15` |

Nawiasy kwadratowe `[id]` oznaczają parametr. W stronie odczytujemy go przez `useParams()`, a w API z drugiego argumentu: `{ params }` → `(await params).id`. W Next.js 15 `params` to obietnica (Promise), dlatego jest `await`.

`app/layout.js` opakowuje wszystkie strony. Jest w nim navbar, stopka, kontener na powiadomienia i import CSS Bootstrapa (raz dla całej aplikacji).

## 3. Jedno żądanie od początku do końca: dodanie wydarzenia

1. **Użytkownik wypełnia formularz** (`components/EventForm.js`). Każde pole jest „kontrolowane”: jego wartość trzymamy w stanie `values` (`useState`), a `onChange` go aktualizuje.
2. **Klik „Zapisz”** wywołuje `handleSubmit`:
   - `e.preventDefault()` – blokuje domyślne przeładowanie strony,
   - `validateEvent(values)` – sprawdza dane (`lib/validation.js`),
   - jeśli są błędy, zapisuje je w stanie `errors`, pole dostaje klasę Bootstrapa `is-invalid`, a pod nim pojawia się `invalid-feedback` z komunikatem. Funkcja kończy się `return`, więc **nic nie jest wysyłane**.
3. **Dane są poprawne** → `onSubmit(values)`, czyli funkcja przekazana ze strony `app/wydarzenia/nowe/page.js`:
   ```js
   apiFetch('/api/events', { method: 'POST', body: JSON.stringify(values) })
   ```
4. **Serwer** – `app/api/events/route.js`, funkcja `POST`:
   - `readJson(request)` – czyta JSON (uszkodzony JSON → 400),
   - `validateEvent(body)` – **ta sama walidacja jeszcze raz, na serwerze**. Błąd → `throw new HttpError(400, …, errors)`,
   - `createEvent(value)` – `INSERT` do bazy (`lib/events.js`),
   - `json(nowe, 201)` – odpowiedź **201 Created** z utworzonym obiektem.
5. **Błędy** – każdy handler ma `try/catch`, a `catch` woła `handleError` (`lib/http.js`). `HttpError` zamienia się na JSON z właściwym kodem, a każdy inny błąd na 500 z ogólnym komunikatem (szczegóły tylko w logach serwera).
6. **Z powrotem w przeglądarce** – `apiFetch` (`lib/api-client.js`) sprawdza `response.ok`. Przy błędzie rzuca wyjątek z komunikatem z API, a formularz pokazuje go w alercie i przy polach. Przy sukcesie:
   - `showToast('Zapisano nowe wydarzenie.')` – powiadomienie,
   - `router.push('/wydarzenia/' + id)` – przejście na stronę szczegółów.

Edycja działa tak samo, tylko z `PUT /api/events/:id`, a usuwanie przez `DELETE` z odpowiedzią **204 No Content** (bez treści).

## 4. Pliki po kolei

### `lib/db.js` – baza danych
- Korzysta z `node:sqlite`, czyli SQLite wbudowanego w Node.js 22+, bez dodatkowej biblioteki.
- `process.getBuiltinModule('node:sqlite')` – pobiera moduł prosto z Node.js, żeby bundler Next.js nie próbował go pakować.
- Ścieżka do pliku bazy pochodzi ze zmiennej środowiskowej `DB_PATH` (z `.env`).
- `CREATE TABLE IF NOT EXISTS` tworzy tabele przy pierwszym uruchomieniu, a przy kolejnych nic nie robi. Dlatego dane **nie znikają po restarcie**: są w pliku `data/app.db`.
- `PRAGMA foreign_keys = ON` – SQLite domyślnie nie pilnuje kluczy obcych. Dzięki temu działa `ON DELETE CASCADE`, czyli usunięcie wydarzenia usuwa jego zapisy.
- `UNIQUE (event_id, email)` – baza sama nie pozwoli zapisać tego samego e-maila dwa razy na jedno wydarzenie.
- `globalThis.__appDb` – jedno połączenie na cały proces. W trybie dev Next.js przeładowuje moduły, więc bez tego otwieralibyśmy bazę przy każdej zmianie w kodzie.

### `lib/events.js` – zapytania SQL
- Każda funkcja to jedna operacja: `listEvents`, `getEvent`, `createEvent`, `updateEvent`, `deleteEvent` oraz to samo dla zapisów.
- **Parametry `?`**: `prepare('… WHERE id = ?').get(id)`. Wartość od użytkownika nigdy nie jest doklejana do tekstu SQL, więc **SQL injection jest niemożliwe**.
- **Sortowanie**: nazwy kolumny nie da się przekazać jako `?`, dlatego jest **biała lista** `SORT_COLUMNS`. Jeśli ktoś wyśle `sort=;DROP TABLE`, użyta zostanie domyślna kolumna `date`.
- `registered` liczy podzapytanie `SELECT COUNT(*) FROM registrations …`.
- **Stronicowanie**: `LIMIT ? OFFSET ?`, gdzie offset = `(strona - 1) * limit`. Osobne zapytanie `COUNT(*)` daje `total`, z którego liczymy `totalPages`.
- Reguły biznesowe: `createRegistration` sprawdza, czy są wolne miejsca (inaczej 409) i czy e-mail nie jest już zapisany (409). `updateEvent` nie pozwala zmniejszyć limitu poniżej liczby zapisanych (409).

### `lib/validation.js` – walidacja
- Jeden plik używany **w przeglądarce i na serwerze**, więc komunikaty są identyczne.
- Funkcja zwraca `{ valid, errors, value }`. `errors` to obiekt `{ pole: komunikat }`, a `value` to oczyszczone dane (np. przycięte spacje, e-mail małymi literami).
- `text()` zwraca `''`, jeśli ktoś wyśle liczbę lub obiekt zamiast tekstu. Serwer nie wywróci się na dziwnych danych.
- Data jest sprawdzana dokładnie, więc 30 lutego zostanie odrzucony.

### `lib/http.js` – pomocnicze funkcje API
- `HttpError` – własna klasa błędu z kodem HTTP.
- `json()`, `noContent()` – tworzą odpowiedzi (`Response.json` to standard Web API).
- `parseId()` – `/api/events/abc` daje 400, a nie błąd bazy.
- `handleError()` – jedno miejsce zamiany błędów na odpowiedzi.

### `app/api/**/route.js` – endpointy
- Nazwa eksportowanej funkcji = metoda HTTP: `export async function GET`, `POST`, `PUT`, `DELETE`. Tak Next.js wie, którą funkcję wywołać.
- Każdy handler wykonuje te same kroki: pobranie id → walidacja → operacja w `lib/events.js` → odpowiedź z kodem.

| Sytuacja | Kod |
|---|---|
| odczyt, edycja OK | 200 |
| utworzono | 201 |
| usunięto (brak treści) | 204 |
| złe dane / zły JSON / złe id | 400 |
| nie ma takiego zasobu | 404 |
| konflikt z regułą (brak miejsc, duplikat) | 409 |

### `lib/api-client.js` – wywołania API z przeglądarki
- Opakowuje `fetch`: ustawia nagłówek JSON, przy 204 zwraca `null`, a przy błędzie rzuca wyjątek z komunikatem z API i polami `status` oraz `details`.
- Strony używają `try/catch`, więc błąd nie zostawia pustego ekranu, tylko pokazuje `ErrorAlert`.

### Strony (`app/**/page.js`)
- **`'use client'`** na górze oznacza **komponent kliencki**, który działa w przeglądarce. Potrzebny wszędzie, gdzie jest `useState`, `useEffect` albo obsługa kliknięć.
- `app/page.js` (strona główna) **nie** ma `'use client'`, więc jest **komponentem serwerowym**: HTML powstaje na serwerze i nie wysyłamy do przeglądarki jej kodu JS.
- Wzorzec ładowania danych (np. `app/wydarzenia/page.js`):
  ```js
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadEvents = useCallback(async () => { … }, [search, when, sort, page]);
  useEffect(() => { loadEvents(); }, [loadEvents]);
  ```
  `useEffect` uruchamia pobieranie po wyświetleniu strony i za każdym razem, gdy zmieni się filtr, sortowanie lub strona. `useCallback` sprawia, że funkcja zmienia się tylko wtedy, gdy zmienią się te wartości.
  Podczas ładowania widać `LoadingSpinner`, przy błędzie `ErrorAlert` z przyciskiem „Spróbuj ponownie”, a przy pustej liście komunikat „Brak wydarzeń”.
- **Wyszukiwanie z opóźnieniem (debounce)**: `setTimeout` 300 ms. Żądanie idzie dopiero, gdy użytkownik przestanie pisać, a nie po każdej literze.
- **Odświeżanie po zmianie**: po usunięciu, zapisie lub wypisaniu wołamy ponownie `loadEvents()` / `load()`, więc lista i liczba miejsc są zawsze aktualne.
- Szczegóły wydarzenia pobierają wydarzenie i uczestników **równolegle** przez `Promise.all`.

### Komponenty (`components/`)
Każdy komponent dostaje dane przez **props** i niczego nie wie o reszcie aplikacji, więc można go użyć wielokrotnie.

| Komponent | Gdzie używany | Elementy Bootstrapa |
|---|---|---|
| `AppNavbar` | layout | navbar, collapse (zwijanie na telefonie przez `useState`) |
| `EventForm` | dodawanie i edycja (**ten sam komponent**) | form-control, is-invalid, invalid-feedback, card |
| `EventCard` | lista | card, btn |
| `SeatsBadge` | lista, szczegóły | badge (kolor zależny od wolnych miejsc) |
| `ConfirmModal` | lista, szczegóły | modal, modal-backdrop |
| `RegistrationForm` | szczegóły | form, row/col |
| `Pagination` | lista | pagination |
| `LoadingSpinner`, `ErrorAlert` | wszędzie | spinner, alert |
| `ToastContainer` | layout | toast |

**Powiadomienia** (`lib/toast.js` + `ToastContainer`): `showToast()` wysyła zdarzenie przeglądarki `app:toast`, a `ToastContainer` w layoucie go nasłuchuje. Layout nie znika przy przejściu na inną stronę, więc powiadomienie „Zapisano” jest widoczne nawet po przekierowaniu.

**Okno potwierdzenia**: renderujemy je tylko wtedy, gdy `show` jest `true`. Klasy Bootstrapa (`modal d-block` + `modal-backdrop show`) dają wygląd, a o widoczności decyduje stan Reacta, bez skryptu Bootstrapa.

### Bootstrap – gdzie i jak
- Import CSS: `app/layout.js` → `import 'bootstrap/dist/css/bootstrap.min.css'`.
- **Siatka**: `container` → `row g-3` → `col-12 col-sm-6 col-lg-4`. Na telefonie karta zajmuje całą szerokość (12/12), na tablecie połowę (6/12), na komputerze 1/3 (4/12).
- **Motyw**: `app/globals.css` nadpisuje zmienne CSS Bootstrapa (`--bs-primary`, `--bs-border-radius`, czcionka). Bootstrap 5.3 czyta z nich kolory, więc nie trzeba kompilować Sassa.
- Nie ładujemy `bootstrap.bundle.js` (części JavaScript Bootstrapa), bo interakcje (menu, modal) obsługuje React. Unikamy w ten sposób dwóch bibliotek sterujących tym samym elementem.

### Testy (`tests/`, `playwright.config.mjs`)
- `webServer` w konfiguracji: Playwright **sam** wykonuje `npm run build && npm run start` na porcie 3100, z `DB_PATH=data/test.db` (osobna baza) i `NEXT_DIST_DIR=.next-test` (osobny build). Testy sprawdzają wersję produkcyjną i nie ruszają Twoich danych.
- `workers: 1` – testy idą po kolei, bo wszystkie korzystają z jednego pliku bazy.
- **Testy UI** (`events-ui.spec.mjs`) używają fixture `page`, czyli prawdziwej przeglądarki:
  - `page.getByLabel('Tytuł').fill(…)` – szuka pola po etykiecie, tak jak użytkownik,
  - `page.getByRole('button', { name: 'Zapisz' }).click()`,
  - `await expect(…).toBeVisible()` – Playwright **sam czeka** (do 10 s), aż element się pojawi, więc nie trzeba pisać `sleep`.
- **Testy API** (`events-api.spec.mjs`) używają fixture `request`, czyli żądań HTTP bez przeglądarki: `request.post('/api/events', { data })`, `expect(response.status()).toBe(201)`.
- `helpers.mjs` – `uniqueTitle()` dodaje znacznik czasu, więc testy nie zależą od tego, co już jest w bazie. `createEventViaApi()` przygotowuje dane szybko, bez klikania.
- Test negatywny w UI dodatkowo nasłuchuje `page.on('request')` i sprawdza, że **nie poszło żadne żądanie POST**, czyli że formularz naprawdę zablokował wysyłkę.

### Bezpieczeństwo – gdzie co jest
| Zabezpieczenie | Plik |
|---|---|
| `.env` poza repozytorium | `.gitignore`, `.env.example` |
| walidacja na serwerze | `app/api/**/route.js` → `lib/validation.js` |
| SQL injection | `lib/events.js` (parametry `?`, biała lista sortowania) |
| XSS | React escapuje `{zmienne}` w JSX; brak `dangerouslySetInnerHTML` |
| ukrywanie szczegółów błędów | `lib/http.js` → `handleError` |
| nagłówki HTTP | `next.config.mjs` → `headers()` |
| audyt zależności | `npm audit`, wynik w README |

## 5. Pytania prowadzącego – pełne odpowiedzi

**Czym różni się framework od biblioteki? Do której grupy należą użyte narzędzia?**
Bibliotekę wywołuję ja, w swoim kodzie, wtedy, kiedy chcę. Framework narzuca strukturę i to on wywołuje mój kod, co nazywa się odwróceniem sterowania (*inversion of control*). Przykład z projektu: nie piszę kodu, który nasłuchuje na porcie i sprawdza adres. Tworzę plik `app/api/events/route.js` z funkcją `GET`, a Next.js sam ją wywołuje przy żądaniu. **React** to biblioteka do budowy interfejsu, bo nie narzuca routingu ani struktury projektu. **Next.js** to framework aplikacji, **Bootstrap** to framework CSS (UI), który narzuca system siatki i klas, a **Playwright** to framework testowy, który sam uruchamia testy, przeglądarkę i raporty.

**Dlaczego Bootstrap, a nie Tailwind albo Material UI?**
Bootstrap ma gotowe komponenty (formularze z obsługą błędów, modal, navbar, toast), więc szybko zbudowałem/-am spójny i responsywny interfejs. Tailwind byłby trudniejszy na start, bo każdy komponent trzeba złożyć z klas narzędziowych. Dałby za to pełną swobodę wyglądu i mniejszy plik CSS, bo usuwa nieużywane klasy. Material UI to komponenty React z gotowym stylem Material Design: wygodne, ale cięższe i trudniejsze do dostosowania.

**Gdzie odbywa się walidacja i dlaczego nie wystarczy ta w formularzu?**
W dwóch miejscach, obie korzystają z `lib/validation.js`. W formularzu (`EventForm.js`) walidacja służy wygodzie użytkownika, który od razu widzi błąd. Na serwerze (`route.js`) służy bezpieczeństwu. Walidację w przeglądarce można obejść: wyłączyć JavaScript, zmienić kod w DevTools albo wysłać żądanie z Postmana lub curl z pominięciem formularza. O tym, co trafia do bazy, musi decydować serwer.

**Komponent serwerowy a kliencki?**
Komponent serwerowy (domyślny w App Routerze, np. `app/page.js`, `app/layout.js`) wykonuje się na serwerze. Do przeglądarki trafia gotowy HTML, a nie jego kod JS. Może czytać pliki czy bazę, ale nie może używać `useState`, `useEffect` ani `onClick`. Komponent kliencki ma na górze `'use client'` (np. `EventForm.js`, strony z listą): jego kod trafia do przeglądarki i obsługuje interakcje oraz stan. W projekcie strony z danymi są klienckie, bo pobierają je z API i reagują na działania użytkownika.

**Co sprawdza test „zapis uczestnika i blokada po wyczerpaniu miejsc” i co by się stało, gdyby funkcja przestała działać?**
Test tworzy przez API wydarzenie z 1 miejscem, otwiera jego stronę, zapisuje Annę Nowak i sprawdza trzy rzeczy: Anna jest na liście uczestników, pojawił się komunikat o braku miejsc i nie ma już przycisku „Zapisz się”. Gdyby przestało działać liczenie miejsc (np. błąd w podzapytaniu `COUNT`), formularz nadal by się wyświetlał i test zakończyłby się błędem. Podobnie test API „409” wychwyci sytuację, w której serwer przestałby pilnować limitu.

**Które dane nie mogą trafić do repozytorium i jak to zabezpieczono?**
Hasła, klucze API, tokeny, dane dostępowe do bazy, czyli wszystko z pliku `.env`. `.env` jest w `.gitignore`, a w repozytorium jest tylko `.env.example` z nazwami zmiennych bez poufnych wartości. Plik bazy (`data/*.db`) też jest ignorowany, bo zawiera dane osobowe uczestników (imiona, e-maile). Gdyby coś poufnego trafiło do commita, samo usunięcie pliku nie wystarczy, bo zostaje w historii. Trzeba wtedy zmienić hasło lub klucz i wyczyścić historię (np. `git filter-repo`).

**Dlaczego `PUT`, a nie `PATCH`?**
Formularz edycji zawsze wysyła komplet pól, więc to pełna podmiana zasobu, czyli `PUT`. `PATCH` służy do zmiany części pól.

**Dlaczego DELETE zwraca 204?**
204 No Content oznacza, że operacja się udała i nie ma czego zwrócić.

**Czym jest 409?**
Conflict: dane są poprawne, ale kolidują ze stanem zasobu, np. wydarzenie jest pełne albo ten e-mail jest już zapisany.

**Jak dane przetrwają restart?**
Są w pliku SQLite `data/app.db` na dysku, a nie w pamięci. `CREATE TABLE IF NOT EXISTS` nie kasuje istniejących tabel.

**Co robi `npm run build`?**
Kompiluje i optymalizuje aplikację do wersji produkcyjnej (minifikacja, podział kodu, prerenderowanie stron statycznych) w katalogu `.next`. `npm run start` uruchamia tę wersję. `npm run dev` jest wolniejszy, ale przeładowuje zmiany na bieżąco.
