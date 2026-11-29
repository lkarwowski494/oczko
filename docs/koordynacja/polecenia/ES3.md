# ES3 — rola 07 fix: bramka czerwona na kandydacie 1.0.2 a86117f4 (Jakość · iOS 46194765775) — scen. 31 NFR-WYD-001 i PU-008 (2026-11-29)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 4 USD (STOP 5,2). Decyzja: KO-257. Pula P: **P-1171…P-1173**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/es3-stan.md`, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix, moduł `e2e-mobilne`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --moduly e2e-mobilne --zadania KO-257 --plik <scratchpad>/07-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/es3-bramka-1-0-2-2026-11-29` od **a86117f4** (integracja = kandydat 1.0.2 po ES2 i FX3). `npm ci`. Wejście: run **46194765775** na a86117f4 (failure, koniec 00:21 29.11). Części 1–3 iPhone i iPad zielone; czerwona tylko **część 4 iPhone** (artefakt `e2e-czesc-4-iphone`, ok. 400 MB — pobierz do scratchpada, rozpakuj tylko katalogi 31 i PU-008) oraz `eksperymenty-wzoru` (kod 65, znane informacyjne — tylko potwierdź jednym zdaniem). Punkt odniesienia: run **46176830318** (1e899a31) — tam 31 i PU-008 zielone. Kod aplikacji między 1e899a31 a a86117f4: tylko `src/ekrany/Oferty.tsx` (FX3). Wcześniej: `docs/jakosc/es2-e2e.md`, `docs/jakosc/dg4-e2e.md`, P-091 9a/10a.

## Zadania
1. **Scen. 31 (bramka) NFR-WYD-001** „p95 z 20 stuknięć ≤ 100 ms”: krok 130 — asercja tekstu `e2e-pomiar-plus` fałszywa, wartość licznika (22) poprawna. Odczytaj z artefaktu (zrzut kroku 130, hierarchia, ew. log aplikacji) faktyczne p95 i „first”. Porównaj z 46176830318 i z 122 (pomiar bez panelu, informacyjny) w tym samym runie. Klasyfikacja: (b) regresja (czy diff FX3 może dotknąć licznika — uzasadnij) albo (c) niestabilność pomiaru na symulatorze (dowód: wartość, historia wyników 31 w kilku ostatnich runach na integracji i `main`, GL w trybie programowym). NIE zmieniasz progu ani asercji.
2. **PU-008** (część 4, dwa podejścia czerwone: „2 highlights” fałszywe; w 46176830318 zielony): panel ZA1 „stroke mismatches”/`e2e-wzor-rozjazdy` — odczytaj N i ostatni opis; czy obrona ZA1 zadziałała, ile zakreśleń widać. Klasyfikacja jak wyżej + czy to blokuje 1.0.2 (PU-008 jest w teście F 1261).
3. PU-135 AX5 (1/2) w osobnym kroku — informacyjne; jedno zdanie, czy nowe względem 46176830318.
4. Raport od razu po 1–2 (≤ 10 linii). Rekomendacja dla koordynatora z co najmniej dwiema opcjami (np. ponowne uruchomienie zadania części 4 bez zmian z zapisem jako wyjątek nazwany vs. diagnoza 08) i kompromisem. Decyzja o ponowieniu należy do koordynatora — sama NIE uruchamiasz.
5. P-1171… w `docs/decyzje.md`; `docs/jakosc/es3-e2e.md`; verify kod 0 → `docs/jakosc/es3-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Bez kodu aplikacji; bez workflowów; nie usuwasz i nie osłabiasz scenariuszy ani testów (P-091 9a: bez ponowień asercji); bez scalania, dispatchu, re-run; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP; artefakty pobierasz do scratchpada.

## Raport (≤ 10 linii, send_message)
Po zadaniach 1–2: klasy + wartości p95 + N panelu ZA1 + rekomendacja. PRZEKAZANIE: SHA, pliki, verify, koszt.
