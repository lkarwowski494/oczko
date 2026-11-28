# JQ1 — stan (07 fix JAK-19, bramka przed buildem 1.0.2; 2026-11-28)

- Gałąź `claude/jq1-bramka-1-0-2-2026-11-28` od 3d7f639a. Polecenie: `koordynacja:docs/koordynacja/polecenia/JQ1.md` @ a84e1dbf. Decyzje P-1150…P-1153.
- Zad. 1: ostatni build 1241 (`v1.0.1-b1241` @ 585ccf3b); protokół `test-fizyczny/1241.md` **nie istnieje** (61 PU F otwartych) → pytanie do właściciela przez koordynatora (opcje A/B/C, raport 28.11). Bramka lokalnie (`POMIN=true … bramka`): kontrola 2 zielona, kontrola 3 czerwona — do odpowiedzi właściciela.
- Zad. 2: linia `Przegląd: build 1251 @ 3d7f639a` w katalogu; nowe PU od 1241: F PU-346…351, B PU-345, PU-352…362; zmienione PU-005, 016, 022, 026, 030, 126, 127; klasy bez zmian.
- Zad. 3: `test-fizyczny/1251.md` (67 F, wyniki puste; instrukcja 8 F + PU-008). Numer 1251 warunkowy (P-1151) — pytanie do koordynatora.
- Zad. 4: nowe B mają testy (kontrola 2 z wymogiem testów B: 0 błędów); nowych scenariuszy A brak (123, 124 = oczekujące B). Przebieg A: cały zestaw Jakość · iOS na SHA kandydata (koordynator).
- Następny krok: po odpowiedzi właściciela — `1241.md` z cytatami (format jak 1221.md), bramka `POMIN=true … bramka` kod 0; ewentualna zmiana nazwy 1251.md.
