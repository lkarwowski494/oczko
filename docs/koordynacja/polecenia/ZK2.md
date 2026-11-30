# ZK2 — rola 03 fix (zmiany zakresu): zakres 1.0.3 (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: opus. Pułap: 5 USD (STOP 6,5). Decyzja: KO-263. Pula P: **P-1181…P-1185**. Kontekst: od 30% kończysz krok, stan w `docs/zakres-1-0-3-stan.md`, push, PRZEKAZANIE.

## Rola
03-zakres, tryb fix, moduł `zmiany-zakresu`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 03-zakres --tryb fix --moduly zmiany-zakresu --zadania KO-263 --plik <scratchpad>/03-fix.md`; przeczytaj w całości. Kwarantanna z CLAUDE.md obowiązuje (rola 03: tylko `CLAUDE.md`, `docs/`, źródła zewnętrzne).

## Start
Gałąź `claude/zk2-zakres-1-0-3-2026-11-30` od **9c001ef0** (`origin/claude/youthful-pasteur-kx83sn`). Wzór: `docs/zakres-1-0-2.md` (struktura, bramka, bezpieczniki, paczka dla 04/05). Wejście: `docs/scope-contract.md`, `docs/zakres-1-0-2.md` (U7 forma B, bezpiecznik 1, P-1090/P-1091), `docs/decyzje.md` (P-1093, P-1127, KO-234 w treści P-), `docs/brd/research-1-0-2.md` (U8-A), `docs/jakosc/es4-e2e.md` (PU-057 „1 page”), `docs/jakosc/przypadki-uzycia.md`.

**Decyzja właściciela (2026-11-30 ok. 14:10 UTC, czat koordynatora, dosłownie): „Tak zacznij”** — odpowiedź na propozycję koordynatora: start 1.0.3 teraz; wstępny zakres koordynatora (do bramki, nie do odmowy):
- **U7-B** przypominacz forma B + zwijanie karty po czasie (odłożone z 1.0.2, P-1127; prototyp PB1 dał NIE dla przerysowania bez procesu aplikacji — forma do ustalenia z 05);
- **U8-A** pole „ile oczek powinno być” w liczniku oczek (KO-234, P-1093; OP-38 migracja);
- **PU-057** Word z wymuszonymi podziałami stron pokazuje „1 page” zamiast 3 (błąd, deterministyczny w runach 46211151209, 46230582795);
- **U11 (sygnał FB 22)**: schemat z samymi rzędami nieparzystymi (lewa strona przerabiana bez schematu) — opcja na wzorze: znacznik o 1 rząd schematu co 2× „+1” (dziś `krokZnacznika` zawsze ±1);
- **U12 (sygnał 24)**: zakreślacz rysuje linię prostą („fale Dunaju” palcem i Pencilem) — prostowanie kreski;
- **U13 (sygnał 26)**: iPad — wzór na pełną szerokość zamiast marginesów ok. 2 cm (dziś dopasowanie całej strony; powiększenie palcami zapamiętywane).
Poza 1.0.3 (do listy 1.1, bez projektu): **sygnał 25** kilka kolorów zakreślacza; **sygnał 27** położenie licznika poziomo (dół/bok/pływające okno) dla szerokich schematów; U9-A, W1 (KO-234).
Sygnały: jedna osoba przy 22/24/26 (n=1), 2 głosy za przypominaczem (sygnały 10 i 21) — liczby to sygnał, nie dowód.

## Zadania
1. Wiersze ZM dla U7-B, U8-A, PU-057 (jako poprawka błędu, bez bramki wartości), U11, U12, U13 przez bramkę modułu (praca i dowód, intuicyjność, koszt, podłogi i skutki). Decyzja startu jest — bramka ustala formę, koszt i skutki; jeśli coś nie przechodzi bramki (np. U11 przy n=1), zapisz rekomendację „1.1” z powodem — to nie odmowa, koordynator rozstrzyga.
2. Kontrakt: F-nn albo zmiany wierszy; kolejność i zależności (05: U7-B forma, U8-A OP-38, U12/U13 natywnie; 04: U8-A, U11, U12; 08 wszystko). Apetyt: jedna wersja ok. tygodnia pracy agentów + jeden test F właściciela. Bezpieczniki przesunięcia (jak 1.0.2).
3. Paczka wejściowa dla 04 i 05 w `docs/zakres-1-0-3.md`: co projektować, czego nie, kryteria „gotowe” per U. Kontrola skryptem zakresu, jeśli repo go ma, kod wyjścia w raporcie.
4. P-1181… w `docs/decyzje.md` (odnośniki KO-263, ZM-nn). verify (`npm run verify`) kod 0 → `docs/zk2-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Tylko dokumenty; bez kodu, testów kodu i workflowów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela — STOP-y zamieniasz na raport do koordynatora. Bez nazwisk i nazw grup w repo (publiczne). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; przypomnienia i haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 9c001ef0..HEAD`. GitHub tylko przez `gh api` (REST; MCP GitHub wycofany).

## Raport (≤ 10 linii, send_message)
Po zadaniu 1: wynik bramki per U i szacunek reszty. PRZEKAZANIE: SHA, pliki, ZM/F, kolejność ról, decyzje do weta, verify, koszt.
