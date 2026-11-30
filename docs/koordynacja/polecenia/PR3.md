# PR3 — rola 04 fix: projekt 1.0.3 (U8-A, U12, U13) (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: opus. Pułap: 8 USD (STOP 10,5). Decyzja: KO-265. Pula P: **P-1193…P-1197**. Kontekst: od 30% kończysz krok, stan w `docs/design/1-0-3-stan.md`, push, PRZEKAZANIE. WG-38: bez rozszerzania zakresu.

## Rola
04-studio-projektowe, tryb fix (w poleceniu pierwotnie błędnie „04-projekt” — poprawione 15:50). Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 04-studio-projektowe --tryb fix --zadania KO-265 --plik <scratchpad>/04-fix.md`; przeczytaj w całości. Kwarantanna z CLAUDE.md (rola 04: tylko `CLAUDE.md`, `docs/`, źródła zewnętrzne).

## Start
Gałąź `claude/pr3-projekt-1-0-3-2026-11-30` od **672af676**. Wejście: `docs/zakres-1-0-3.md` § „Paczka dla roli 04” (ścieżki pierwszego użycia, „Nie projektować”), `docs/design/` (system „Dzianina”, design-spec 015), P-046, P-1102, P-1184, SP-05. Równolegle pracuje 05 (AR2) — U12/U13 zależą od jej odpowiedzi o PencilKit/PDFKit; projektuj regułę, wykonalność potwierdzi 05.

## Zadania
1. U8-A: pole celu oczek (nazwa, miejsce w „Dodaj licznik” i „Ustawienia licznika”, tylko „Oczka”), widok „48 / 64”, zgodność i różnica tekstem i kształtem; przejście poznawcze (4 pytania NN/g).
2. U12: reguła prostowania (zawsze odcinek czy przyciąganie do poziomu/pionu; kąt; krótka kreska); przejście poznawcze.
3. U13: reguła skali pierwszego otwarcia (iPad poziomo/pionowo, okno kompaktowe, iPhone poziomo); przejście poznawcze.
4. Teksty pl i en w kluczach i18n; wynik do kolumny „Intuicyjność” (bramka `zmiany-zakresu`); P-1193…; verify kod 0 → `docs/design/pr3-verify.txt`. Commit, push.

## Zakazy
Tylko `docs/`; bez kodu i testów kodu; bez workflowów. Nie projektować tego, co paczka wyklucza (ZM-35, ZM-36, U11). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; przypomnienia i haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 672af676..HEAD`. GitHub tylko przez `gh api` (REST). Bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela — STOP-y zamieniasz na raport do koordynatora.

## Raport (send_message)
Po 1: U8-A (nazwa, widok, wynik przejścia). PRZEKAZANIE: SHA, pliki, klucze, decyzje do weta, verify, koszt.
