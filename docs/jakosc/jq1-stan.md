# JQ1 — stan (07 fix JAK-19, bramka przed buildem 1.0.2; 2026-11-28)

- Gałąź `claude/jq1-bramka-1-0-2-2026-11-28` od 3d7f639a. Polecenie: `koordynacja:docs/koordynacja/polecenia/JQ1.md` @ a84e1dbf. Decyzje P-1150…P-1153; KO-248, KO-249 (numer), KO-250 (protokół 1241).
- Zad. 1: ostatni build 1241 (`v1.0.1-b1241` @ 585ccf3b). Protokół `test-fizyczny/1241.md` zapisany wg wariantu A słowami właściciela (28.11 ok. 15:50 UTC „a”): PU-126 zrobione, 60 pominięte; `recenzja 1241` kod 0.
- Zad. 2: linia `Przegląd: build 1261 @ 3d7f639a` w katalogu; nowe PU od 1241: F PU-346…351, B PU-345, PU-352…362; zmienione PU-005, 016, 022, 026, 030, 126, 127; klasy bez zmian.
- Zad. 3: `test-fizyczny/1261.md` (67 F, wyniki puste; instrukcja 8 F + PU-008). Numer 1261 (KO-249: run 25 `bez_wysylki` = 1251, run 26 z wysyłką = 1261).
- Zad. 4: nowe B mają testy; nowych scenariuszy A brak (123, 124 = oczekujące B). Bramka lokalnie `POMIN=true … bramka` (kontrole 2 i 3) — wynik w PRZEKAZANIU; kontrola 1 (E2E) i przebieg A na SHA kandydata — koordynator.
- **SHA kandydata zmieni się o commit wersji 1.0.2 (rola 10, app.json `version` 1.0.1 → 1.0.2) — bez zmiany kodu; linia „Przegląd” zostaje @ 3d7f639a.**
- Otwarte po buildzie 1261: wyniki 8 F z instrukcji + słowa właściciela dla pozostałych 59 F (wynik albo pominięcie) — przed buildem po 1261 i przed App Review 1261.
