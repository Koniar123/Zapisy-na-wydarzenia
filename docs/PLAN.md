# Plan pracy i checklista

## Teraz – przed zajęciami (ok. 30–40 minut)

1. **Rozpakuj projekt** i otwórz folder w VS Code.
2. Sprawdź wersję Node.js: `node -v` musi pokazać **22.13 lub nowszą**. Jeśli jest starsza, zainstaluj wersję LTS z nodejs.org.
3. Zainstaluj zależności i uruchom aplikację:
   ```bash
   npm install
   cp .env.example .env            # PowerShell: Copy-Item .env.example .env
   npm run dev
   ```
   Otwórz http://localhost:3000 i przeklikaj: listę, dodawanie, szczegóły, zapis, edycję i usuwanie.
4. Uruchom testy (zatrzymaj wcześniej `npm run dev` przez Ctrl+C albo zostaw go, bo testy używają innego portu):
   ```bash
   npx playwright install chromium
   npm test
   ```
   Powinno się wyświetlić: `12 passed`.
5. Uruchom `npm audit` i wpisz wynik do README (sekcja 7).
6. Załóż repozytorium na GitHubie (puste, bez README) i wyślij kod:
   ```bash
   git init
   git add .
   git commit -m "Aplikacja zapisów na wydarzenia: API, interfejs, testy"
   git branch -M main
   git remote add origin https://github.com/TWOJ-LOGIN/zapisy-na-wydarzenia.git
   git push -u origin main
   ```
   **Przed `git add .` sprawdź**, że `git status` NIE pokazuje pliku `.env`. Powinien go ukrywać `.gitignore`.
7. Wklej zgłoszenie tematu z `docs/ZGLOSZENIE.md` na Moodle (z linkiem do repozytorium).
8. Przeczytaj `docs/JAK-TO-DZIALA.md` i `docs/PREZENTACJA.md`.

## Oddawanie części (tagi)

Oceniany jest stan kodu **48 h przed prezentacją**, więc tag wypchnij wcześniej.

| Część | Co musi działać | Tag |
|---|---|---|
| 1 – API REST (25 pkt) | CRUD w `app/api`, walidacja (400), 404, SQLite, README z endpointami | `git tag czesc-1` → `git push origin czesc-1` |
| 2 – Interfejs (30 pkt) | 5 stron, strona dynamiczna `[id]`, komponenty, formularz z walidacją, Bootstrap, responsywność, zrzuty ekranu w README | `git tag czesc-2` → `git push origin czesc-2` |
| 3 – Testy i bezpieczeństwo (25 pkt) | 12 testów Playwright, `.env.example`, `npm audit` w README, `npm run build && npm run start` | `git tag czesc-3` → `git push origin czesc-3` |

Jeśli prowadzący wymaga oddawania części po kolei, a kod jest już gotowy w całości, zapytaj go, czy możesz oznaczyć tagami kolejne commity. Możesz też oddać od razu całość.

## Lista kontrolna (z rozdziału 13 wymagań)

**Część 1**
- [ ] 4 operacje CRUD działają i zwracają właściwe kody HTTP (200, 201, 204, 400, 404)
- [ ] Niepoprawne dane są odrzucane z czytelnym komunikatem
- [ ] Dane nie znikają po ponownym uruchomieniu (plik `data/app.db`)
- [ ] README zawiera listę endpointów i instrukcję uruchomienia; tag `czesc-1`

**Część 2**
- [ ] Co najmniej 3 strony z nawigacją, w tym dynamiczna (`/wydarzenia/[id]`)
- [ ] Każda operacja CRUD dostępna z interfejsu
- [ ] Komunikat podczas ładowania i przy błędzie
- [ ] Czytelne na telefonie, 2–3 zrzuty ekranu w README; tag `czesc-2`

**Część 3**
- [ ] Co najmniej 5 testów, w tym negatywny, i wszystkie przechodzą (`npm test`)
- [ ] `.env` w `.gitignore`, `.env.example` w repozytorium
- [ ] Wynik `npm audit` opisany w README
- [ ] `npm run build` i `npm run start` działają; README kompletne; tag `czesc-3`

## Elementy dodatkowe, które już są w projekcie

- drugi zasób powiązany z pierwszym (zapisy na wydarzenie),
- filtrowanie, sortowanie, wyszukiwanie i stronicowanie w API,
- wyszukiwanie i filtrowanie w interfejsie, potwierdzenie przed usunięciem, powiadomienia „Zapisano”, własny motyw Bootstrapa,
- GitHub Actions (testy po każdym pushu).

Czego nie ma (opcjonalne): logowania użytkownika i publikacji w internecie. Vercel nie zapisze trwale bazy SQLite w pliku, więc do publikacji lepszy byłby Docker albo serwer VPS.
