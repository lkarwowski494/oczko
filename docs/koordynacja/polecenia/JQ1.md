# JQ1 — rola 07 fix JAK-19: bramka scenariuszy przed buildem 1.0.2 (zasada wspólna 22) (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: opus (wysiłek wg roli). Pułap: 10 USD (STOP 13). Decyzja: KO-248. Pula P: **P-1150…P-1153**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/jq1-stan.md`, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix, zadanie JAK-19, moduł `scenariusze-uzytkownika`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --zadania JAK-19 --moduly scenariusze-uzytkownika --plik <scratchpad>/07-fix.md`; przeczytaj w całości. Precedens: `polecenia/PF1.md` na `koordynacja` (protokół 1221), `docs/jakosc/test-fizyczny/1201.md`, `1221.md`.

## Start
Gałąź `claude/jq1-bramka-1-0-2-2026-11-28` od **3d7f639a** (kod 1.0.2 4e41611a + fala tłumaczeń LO1; to kandydat na build 1.0.2 — integracja dostanie go po końcu bieżącego przebiegu iOS). `npm ci`.

## Zadania (kolejność: automat zielony → build N → test F właściciela na N → build N+1)
1. **Stan bramki poprzedniego buildu:** ustal z tagów `v*-b<N>` numer ostatniego buildu (1.0.1 = 1241?) i czy protokół F tego buildu jest zamknięty (`docs/jakosc/test-fizyczny/`). Jeśli nie — lista otwartych pozycji F 1241 w raporcie do koordynatora (koordynator zapyta właściciela; wyniku ani „POMINIĘTE” nie wpisujesz z własnej oceny). Uwaga: właściciel 27.11 testował PU-126 na 1.0.1 z App Store (słowa w `docs/koordynacja/stan.md` na `koordynacja`, dziennik 27.11 22:10–22:40) — cytaty do protokołu 1241, jeśli dotyczy.
2. **Pełna lista PU** z linią `Przegląd` od buildu 1241 do kandydata (zmiany 1.0.2: PU-346…362 i zmienione), klasy bez zmian bez słów właściciela.
3. **Protokół F buildu 1.0.2** w commicie kandydata (`--szkielet <n>`, numer z workflow testflight / tagów; jeśli nieznany — PYTANIE). Lista dla właściciela zawężona do zmian od jego ostatniego testu (fakty właściciela: testuje tylko to, co się zmieniło) — z PU-348 (2b) KO-241, PU-008 (zakreślenia po cofnięciu, ZA1), „+2”, „−1” na ekranie blokady, podpowiedź, „Zrealizuj kod”. Napisy w instrukcji po polsku (pl.json), angielskie w nawiasie.
4. **Scenariusze B** dla nowych PU (zaprogramowane lub istniejące) i lista do przebiegu A; skrypt `sprawdz-scenariusze.mjs --build <n> --statycznie` kod 0 na gałęzi (pełny `--wykonane` po przebiegu iOS na SHA kandydata — zrobi koordynator z wynikiem E2E).
5. P-1150… w `docs/decyzje.md`; verify kod 0 → `docs/jakosc/jq1-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Bez kodu aplikacji, workflowów; nie zmieniasz klas PU, terminów B ani listy PU bez słów właściciela; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (bez AskUserQuestion) — pytania do właściciela formułujesz dla koordynatora. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP.

## Raport (≤ 10 linii, send_message)
Po zadaniu 1: stan protokołu 1241 i pytanie do właściciela (pełna treść, opcje). PRZEKAZANIE: SHA, numer buildu, lista F dla właściciela (liczba pozycji, czas), skrypt statyczny, verify, koszt.
