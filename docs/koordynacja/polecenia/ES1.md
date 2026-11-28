# ES1 — rola 07 fix: czerwone e2e na kodzie 1.0.2 (Jakość · iOS 46158712047) — diagnoza i poprawki scenariuszy (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: opus (wysiłek wg roli). Pułap: 10 USD (STOP 13). Decyzja: KO-252. Pula P: **P-1157…P-1160**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/es1-stan.md`, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix, moduł `e2e-mobilne`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --moduly e2e-mobilne --zadania KO-252 --plik <scratchpad>/07-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/es1-e2e-1-0-2-2026-11-28` od **3706f1f5** (kandydat na build 1.0.2: kod 4e41611a + tłumaczenia + bramka JQ1 + wersja WY3). `npm ci`. Wejście: run **46158712047** (4e41611a — ten sam kod aplikacji co kandydat, poza tekstami 33 języków i wersją): e2e cz. 1, 3, 4 iPhone „Scenariusze” failure; cz. 2 — sprawdź wynik; iPad zielony; eksperymenty-wzoru W1 informacyjny. Artefakty `e2e-czesc-*-iphone` (zrzuty, commands.json); `docs/jakosc/dg4-e2e.md` (znane niestabilne: 05, 08; PU-168 wada scenariusza; PU-008/scen. 100 → panel ZA1 „stroke mismatches: N”), `docs/programista/fa2-stan.md` (ryzyko: ZM-21 zmienia start licznika na „rząd w trakcie” → asercje „0/1/2” w scenariuszach zaczynających od czystej aplikacji), `docs/zakres-1-0-2.md`, P-091 9a/10a.

## Zadania
1. Lista wszystkich porażek (scenariusz, krok, asercja, zrzut) — końcówki logów i artefakty, nie całe logi. Klasyfikacja każdej: (a) oczekiwany skutek zmiany 1.0.2 (ZM-21 i in.) — scenariusz do poprawy, (b) realna regresja aplikacji, (c) niestabilność/maszyna (z dowodem jak DG4), (d) wada scenariusza.
2. (a) i (d): popraw scenariusze w `e2e/` z odnośnikiem do ZM/P- w komentarzu, bez osłabiania (asercja zmienia wartość oczekiwaną zgodnie z nową regułą, nie znika); zmiana zachowania = PYTANIE.
3. (b): NIE poprawiasz kodu — dla każdej regresji opis z dowodem i propozycja testu najpierw czerwonego dla 08 (raport do koordynatora od razu po wykryciu, nie na końcu).
4. Scen. 100 (PU-008): odczytaj panel „stroke mismatches: N” (ZA1/KO-244): N>0 = hipoteza ZA1 prawdziwa, N=0 przy „3 highlights” = fałszywa → zgłoś.
5. P-1157… w `docs/decyzje.md`; `docs/jakosc/es1-e2e.md` (tabela porażek); verify kod 0 → `docs/jakosc/es1-verify.txt`. Commit, push (pre-push = verify). Bez dispatchu — przebieg iOS na wyniku uruchomi koordynator.

## Zakazy
Bez kodu aplikacji; bez workflowów; nie usuwasz i nie osłabiasz scenariuszy ani testów (P-091 9a: bez ponowień asercji); bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP; artefakty pobierasz do scratchpada.

## Raport (≤ 10 linii, send_message)
Po zadaniu 1: liczba porażek per klasa + regresje (b) od razu. PRZEKAZANIE: SHA, poprawione scenariusze, regresje dla 08, scen. 100, verify, koszt.
