# ES1 — stan sesji (07 fix, KO-252, 2026-11-28)

- Gałąź: `claude/es1-e2e-1-0-2-2026-11-28` od `3706f1f5`. Raport: `docs/jakosc/es1-e2e.md`. Decyzje: P-1157…P-1160.
- Zrobione: zad. 1 (97 porażek iPhone + 8 iPad sklasyfikowanych: a 94, b 1 + R3 z kodu, c 0, d 2), zad. 2 (scenariusze a/d w `e2e/`), zad. 3 (R1, R3 zgłoszone koordynatorowi), zad. 4 (panel ZA1 nieosiągnięty — N nieodczytane), zad. 5 (decyzje, raport, verify `docs/jakosc/es1-verify.txt`).
- Następny krok (koordynator): przebieg „Jakość · iOS” na SHA z PRZEKAZANIA; po nim: (1) odczyt „stroke mismatches: N” w scen. 100; (2) porażki tekstów liczonych ze skończonych (lista w raporcie, sekcja „Czego ES1 nie sprawdziła”) — nowa partia 07; (3) R1, R3 — 08 fix.
- Oczekiwane czerwone po poprawkach: 123 (R1), 54 (R3), 95 (DG4, wada gestu), 100 (PU-008 — zależnie od ZA1).
