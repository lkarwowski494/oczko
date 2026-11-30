# AR2 — rola 05 fix: architektura 1.0.3 (U7-B, U8-A, U12, U13) (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE przez send_message). Model: opus. Pułap: 10 USD (STOP 13). Decyzja: KO-265. Pula P: **P-1186…P-1192**. Kontekst: od 30% kończysz krok, stan w `docs/architektura/1-0-3-stan.md`, push, PRZEKAZANIE. WG-38: nie rozszerzaj zakresu w trakcie — nowe tematy do raportu.

## Rola
05-architektura, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 05-architektura --tryb fix --zadania KO-265 --plik <scratchpad>/05-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/ar2-architektura-1-0-3-2026-11-30` od **672af676** (integracja). `npm ci`. Wejście: `docs/zakres-1-0-3.md` § „Paczka dla roli 05” i kryteria „gotowe” (ZM-29, 30, 33, 34), `docs/architektura/1-0-2.md`, `docs/architektura/1-0-2-stan.md`, ADR-0035…0037, P-1099, P-1103, P-1110, P-1127, P-1181…P-1185, KO-258 (`PolitykaZapisuRysunku`, FX4).

## Zadania
1. U7-B: ocena opcji (a)/(b)/(c) z paczki; jeśli (a) — plan sprawdzenia na urządzeniu właściciela (co zbudować: ukryty przełącznik w buildzie TestFlight, kroki właściciela ≤ 10 min, kryterium TAK/NIE, log `ActivityState`) i zdanie, czy połączyć z buildem kandydata 1.0.3 (P-1182: tylko gdy NIE nie zostawia nieużywanego kodu).
2. U8-A: migracja 0003 (kolumna celu), iCloud lokalnie czy synchronizowane (wymaganie: 1.0.2 na drugim urządzeniu nie gubi ani nie nadpisuje celu), kopia i przywracanie.
3. U12: czy PencilKit pozwala zastąpić kreskę zakreślacza odcinkiem po zakończeniu bez naruszenia zapisu, cofania i licznika zakreśleń (PU-008); funkcja geometrii w pakiecie `modules/oczko-wzor/Pakiet` (testowalna `swift test`) z wektorami: prawie pozioma, pionowa, ukośna, stuknięcie.
4. U13: reguła skali „do szerokości obszaru wzoru” przy braku zapamiętanego powiększenia; iPad poziomo/pionowo, okno kompaktowe, iPhone poziomo.
5. **Raport po 1–2 (≤ 10 linii)**, potem 3–4. Wynik: ADR (nowe albo uzupełnienia) + `docs/architektura/1-0-3.md` z wektorami dla 07; P-1186…; verify kod 0 → `docs/architektura/ar2-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Bez kodu aplikacji (prototyp tylko w `docs/architektura/eksperymenty/1-0-3/` albo pakiecie testowym, jeśli niezbędny — zgłoś przed); bez workflowów. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; przypomnienia i haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 672af676..HEAD`. GitHub tylko przez `gh api` (REST). Bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela — STOP-y zamieniasz na raport do koordynatora.

## Raport (send_message)
Po 1–2: U7-B (opcja, plan urządzenia), U8-A (migracja, iCloud). PRZEKAZANIE: SHA, pliki, ADR, decyzje do weta, verify, koszt.
