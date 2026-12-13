# Zgłoszenie tematu (do wklejenia na Moodle)

**Tytuł projektu:** Zapisy na wydarzenia – system zapisów na szkolenia i spotkania

**Opis:** Aplikacja dla organizatorów szkoleń, warsztatów i spotkań w małej firmie lub na uczelni. Organizator dodaje wydarzenia z datą, miejscem i limitem miejsc, a uczestnicy zapisują się na nie przez formularz. Aplikacja pilnuje limitu miejsc i nie pozwala zapisać tej samej osoby dwa razy. Zastępuje zapisy prowadzone w mailach i arkuszach: w jednym miejscu widać listę wydarzeń, wolne miejsca i uczestników.

**Rodzaj aplikacji:** aplikacja webowa.

**Zasoby (CRUD):**
- **wydarzenie** – tytuł, opis, miejsce, data i godzina, liczba miejsc (główny zasób, pełny CRUD),
- **zapis** – imię i nazwisko, e-mail, powiązanie z wydarzeniem (drugi zasób: zapis i wypisanie).

**Frameworki:**
- **Next.js** (kategoria A) – interfejs i API REST w jednym projekcie, routing oparty na plikach i route handlers.
- **Bootstrap** (kategoria B) – szybka budowa responsywnego interfejsu z gotowych komponentów (siatka, formularze, karty, okna dialogowe).
- **Playwright** (kategoria C) – testy end-to-end scenariuszy dodawania, edycji, usuwania i zapisów oraz testy API.

**Repozytorium:** https://github.com/TWOJ-LOGIN/zapisy-na-wydarzenia ← *podmień na swój link*
