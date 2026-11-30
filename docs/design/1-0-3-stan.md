# Stan PR3 — projekt 1.0.3 (rola 04 fix)

Aktualizacja: 2026-11-30 · Gałąź `claude/pr3-projekt-1-0-3-2026-11-30` od 672af676 · Polecenie: `docs/koordynacja/polecenia/PR3.md` (gałąź `koordynacja`) · Prompt: `04-studio-projektowe --tryb fix --zadania KO-265` (prompts, klon `--depth 1` 2026-11-30; w poleceniu „04-projekt” — w bibliotece rola ma nazwę `04-studio-projektowe`).

## Zrobione
- U8-A (ZM-30), U12 (ZM-33), U13 (ZM-34): reguły, makiety, zrzuty, przejścia, klucze, paczka 07/08 — `docs/design/1-0-3.md`; makiety `docs/design/1-0-3/makiety.html`, `docs/design/1-0-3/ipad.html`; 88 zrzutów, 3 arkusze; kontrast 33 pary kod 0; warsztat 0 błędów w interfejsie.
- Decyzje P-1193 (U8-A), P-1194 (U12), P-1195 (U13), P-1196 (wynik w wierszach ZM-30/33/34, pytania do 05) — do weta. P-1197 niewykorzystane.
- Wynik przejścia dopisany w kolumnie „Intuicyjność” ZM-30, ZM-33, ZM-34.
- verify: `docs/design/pr3-verify.txt`.

## Otwarte
- Weto: P-1193…P-1196.
- 05 (AR2): migracja i synchronizacja celu oczek; PencilKit — podmiana kreski z cofaniem i liczbą zakreśleń (bezpiecznik 3); zapis powiększenia tylko po geście (warunek U13 dla wzorów sprzed 1.0.3); skala PDFKit przy obrocie; zdjęcie jako wzór.
- 09: klucze U8-A × 33 języki.
- Parametry U12 (2 g, 1 g, 1,3, 10°) [OCENA] — kalibracja w teście F.
- Po wdrożeniu: tryb audit 04 na zrzutach aplikacji (prawdziwy układ licznika oczek, iPad, 430 pt).

## Następny krok
Koordynator: weto albo przyjęcie P-1193…P-1196 → 05 (odpowiedzi na pytania) → 07 (PU i testy przed kodem z „Paczki dla 07 i 08”) → 08.
