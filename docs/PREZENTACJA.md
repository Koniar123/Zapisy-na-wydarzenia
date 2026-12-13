# Ściąga do prezentacji (ok. 10 minut)

Bez slajdów: pokazujesz działającą aplikację, kod i README. Mów własnymi słowami, a tekst poniżej traktuj jako punkty, nie do czytania.

## Przygotowanie (5 minut przed)

- [ ] W terminalu 1 działa `npm run dev`, a w przeglądarce otwarte jest http://localhost:3000.
- [ ] Terminal 2 jest pusty, w katalogu projektu (tu uruchomisz testy).
- [ ] W VS Code są otwarte zakładki: `app/api/events/route.js`, `lib/validation.js`, `components/EventForm.js`, `tests/events-ui.spec.mjs`, `README.md`.
- [ ] W bazie jest kilka wydarzeń. Jeśli trzeba zacząć od czystej bazy, usuń `data/app.db` i zrestartuj `npm run dev`.
- [ ] Opcjonalnie: testy puszczone wcześniej. Jeśli zabraknie czasu, pokażesz raport (`npm run test:report`).

---

## 1. Wprowadzenie (ok. 1 min)

**Pokazujesz:** stronę główną aplikacji.

**Mówisz:**
> „Mój projekt to aplikacja do zapisów na wydarzenia i szkolenia. Jest dla organizatorów szkoleń i spotkań w firmie albo na uczelni, czyli tam, gdzie dziś zapisy idą mailem albo przez arkusz. Organizator dodaje wydarzenie z datą, miejscem i limitem miejsc, a uczestnicy się zapisują. Aplikacja pilnuje limitu i nie pozwala zapisać tej samej osoby dwa razy. Zbudowałem/-am ją w Next.js, interfejs w Bootstrapie, a testy w Playwright.”

## 2. Demonstracja aplikacji (ok. 4 min)

| Krok | Co klikasz | Co mówisz |
|---|---|---|
| a | **Wydarzenia** w menu | „Lista pobiera dane z mojego API. Mam tu wyszukiwarkę, filtr nadchodzących i zakończonych oraz sortowanie, a wszystko to działa po stronie API.” Wpisz kilka liter w wyszukiwarkę. |
| b | **+ Dodaj wydarzenie**, kliknij **Zapisz** z pustym formularzem | „Najpierw błąd: formularz nie wysyła danych, tylko pokazuje komunikaty przy polach. To walidacja w interfejsie.” |
| c | Wypełnij formularz poprawnie (np. limit **2** miejsca) → **Zapisz** | „Po zapisie trafiam na stronę szczegółów. To strona dynamiczna: adres `/wydarzenia/` i numer z bazy. Na dole pojawia się powiadomienie »Zapisano«.” |
| d | Zapisz 2 osoby | „Zapisy to drugi zasób w API, powiązany z wydarzeniem. Liczba miejsc i pasek postępu odświeżają się po każdej zmianie.” Po drugiej osobie: „Miejsca się skończyły, więc formularz zapisu zniknął. Serwer też by to odrzucił kodem 409.” |
| e | **Edytuj** → zmień tytuł → **Zapisz zmiany** | „Edycja wysyła żądanie PUT. Gdybym chciał/-a zmniejszyć liczbę miejsc poniżej liczby zapisanych, serwer to zablokuje.” |
| f | **Usuń wydarzenie** → okno potwierdzenia → **Tak, usuń** | „Przed usunięciem jest potwierdzenie. Usuwanie to żądanie DELETE z odpowiedzią 204, a zapisy usuwają się razem z wydarzeniem dzięki kluczowi obcemu w bazie.” |
| g | F12 → widok telefonu (Ctrl+Shift+M) | „Interfejs jest responsywny: siatka Bootstrapa układa karty w jednej kolumnie, a menu zwija się do przycisku.” |

Jeśli zostanie czas, otwórz `http://localhost:3000/api/events/99999`: *„API zwraca 404 z komunikatem JSON.”*

## 3. Uruchomienie testów (ok. 1 min)

**Wpisujesz:** `npm test` w terminalu 2.

**Mówisz (podczas budowania, które trwa ok. 30–60 s):**
> „Playwright sam buduje wersję produkcyjną i uruchamia ją na osobnym porcie z osobną bazą testową, więc testy nie psują moich danych. Mam 12 testów: 7 klika w interfejs w prawdziwej przeglądarce (dodanie, edycja, usunięcie, zapis do wyczerpania miejsc, wyszukiwanie), a 5 sprawdza API bezpośrednio. Testy negatywne sprawdzają, że formularz nie wyśle złych danych, że API zwraca 400 przy niepoprawnych danych, 404 przy nieistniejącym wydarzeniu i 409 przy pełnym wydarzeniu.”

**Po wyniku:** „Wszystkie 12 przechodzi.” Pokaż `tests/events-ui.spec.mjs`, test „formularz nie wysyła niepoprawnych danych”: *„Wpisuję złe dane, klikam Zapisz i sprawdzam, że komunikaty są widoczne, adres się nie zmienił i nie poszło żadne żądanie POST.”*

## 4. Omówienie frameworków (ok. 2 min)

**Pokazujesz:** README, sekcja 2 (tabela frameworków).

**Next.js (kategoria A):**
> „Next.js to framework aplikacji oparty na React. Daje mi routing oparty na plikach: folder `app/wydarzenia/[id]` to od razu strona dynamiczna. Daje też route handlers, czyli API REST w tym samym projekcie (pokaż `app/api/events/route.js`: funkcje GET i POST). Alternatywą był React z osobnym backendem w Express, ale wtedy miałbym/-abym dwa projekty i musiał(a) konfigurować routing i CORS. Nuxt czy SvelteKit dają podobne możliwości, ale Next.js był omawiany na zajęciach i ma największą społeczność.”

**Bootstrap (kategoria B):**
> „Bootstrap daje siatkę i gotowe komponenty: navbar, karty, formularze z klasami błędów, modal, toast. Zmieniłem/-am motyw przez zmienne CSS (pokaż `app/globals.css`). Alternatywą był Tailwind: daje większą swobodę wyglądu, ale każdy komponent trzeba złożyć z klas samemu, więc zajęłoby to dłużej. Material UI to gotowe komponenty React, ale cięższe i narzucające styl Google.”

**Playwright (kategoria C):**
> „Playwright testuje aplikację tak jak użytkownik: otwiera przeglądarkę i klika. Ma wbudowane czekanie na elementy, więc testy nie wymagają ręcznych pauz, a do tego testuje API bez przeglądarki. Cypress jest podobny, ale słabiej obsługuje kilka kart i przeglądarek. Vitest i Jest to testy jednostkowe: sprawdzają pojedyncze funkcje, ale nie całą aplikację.”

## 5. Pytania (2–3 min)

Odpowiedzi znajdziesz w `docs/JAK-TO-DZIALA.md`, sekcja „Pytania prowadzącego”. Najważniejsze w skrócie:

| Pytanie | Odpowiedź w 1–2 zdaniach |
|---|---|
| Framework a biblioteka? | Bibliotekę wywołuję ja, a framework wywołuje mój kod („odwrócenie sterowania”). React to biblioteka; Next.js, Bootstrap i Playwright to frameworki. |
| Gdzie jest walidacja i czemu nie wystarczy formularz? | W formularzu (`EventForm.js`) i na serwerze (`route.js` wywołuje `validateEvent`). Formularz da się obejść, wysyłając żądanie np. przez Postmana albo curl, więc o poprawności decyduje serwer. |
| Komponent serwerowy a kliencki? | Serwerowy renderuje się na serwerze i nie trafia do przeglądarki jako JS (np. `app/page.js`). Kliencki ma `'use client'`, działa w przeglądarce i może używać `useState`, `useEffect` i kliknięć (np. `EventForm.js`). |
| Co sprawdza test X i co jeśli funkcja się zepsuje? | Np. test „zapis i blokada”: tworzy wydarzenie z 1 miejscem, zapisuje osobę i sprawdza, że formularz znika. Jeśli zepsuje się liczenie miejsc, test będzie czerwony. |
| Czego nie może być w repozytorium? | Haseł, kluczy API i pliku `.env`. `.env` jest w `.gitignore`, a w repo jest tylko `.env.example` z nazwami zmiennych. Baza danych też jest ignorowana. |

**Gdy nie znasz odpowiedzi:** „Nie jestem pewien/pewna, ale wydaje mi się, że…”. Lepiej się zastanowić na głos niż zgadywać z pewną miną.

---

## Krótka wersja na dziś (jeśli dziś tylko zgłaszasz temat lub oddajesz część 1)

**1 minuta:**
> „Temat: zapisy na wydarzenia i szkolenia. Aplikacja webowa dla organizatorów, którzy dziś zbierają zapisy mailem lub w arkuszu. Główny zasób to wydarzenie (tytuł, opis, miejsce, data, limit miejsc), a drugi to zapis uczestnika. Frameworki: Next.js, bo daje interfejs i API REST w jednym projekcie; Bootstrap do szybkiego, responsywnego interfejsu; Playwright do testów end-to-end.”

Jeśli prowadzący chce zobaczyć część 1, pokaż w przeglądarce `http://localhost:3000/api/events`, potem `app/api/events/route.js` i `lib/validation.js` oraz tabelę endpointów w README.
