# IM3 — rola 08 fix: U12 — druga kreska zakreślacza tuż po pierwszej nie liczy się (PU-292), wysokość pasa 8 pt (2026-12-02)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: opus. Pułap: 13 USD (STOP 17). Decyzja: KO-275. Pula P: **P-1223…P-1226**. Kontekst: od 30% kończysz krok, stan w `docs/programista/im3-stan.md`, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-275 --plik <scratchpad>/08-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/im3-u12-druga-kreska-2026-12-02` od **a46425fd** (integracja = 1.0.3 + ES5). `npm ci`. Wejście: `docs/jakosc/es5-e2e.md` §3, §3a (hipotezy A/B), §4; `docs/programista/im2.md`, `im2-stan.md`, P-1215 (strażnik podmiany sprawdzony tylko na atrapie PencilKit); ADR-0040; `modules/oczko-wzor/ios/WidokWzoru.swift` (`czekaNaPodmiane`, okolice :487-519, :571 `naprawPlotna(tylkoRownaLiczba:)`); reguła 04 P-1194 (grubość pasa g = mediana szerokości punktów, zakreślacz 18 pt); PU-008/KO-258 (zapis od razu po kresce).
Fakty z runu 46843622173 attempt 2: PU-292 (cz. 3) — pierwsza kreska wyprostowana (panel „kierunek=poziomo wysokosc=8”), druga 1,6 s później nie policzona („2 highlights” fałszywe); 26 BR-WZR-008 — 1. podejście kreska nie powstała, ponowienie zielone; PU-372 zielony.

## Zadania
1. **Raport od razu (≤ 10 linii), zanim zmienisz kod:** odczytem kodu — czy hipoteza A jest możliwa (kreska B zaczęta w oknie podmiany kreski A: pochłonięta albo nadpisana), jaki ślad by zostawiła; czy „wysokosc=8” zgadza się z regułą (g=18?) — jeśli nie, to osobny błąd; plan testu najpierw czerwonego (atrapa delegata z IM2 rozszerzona o sekwencję A→B w oknie podmiany; swift test Pakietu, jeśli logika da się wydzielić).
2. Jeśli wada wykazana: test czerwony → poprawka minimalna → zielony; PU-008, PU-372 bez zmian. Jeśli niewykazalna bez macOS: panel E2E z liczbą kresek przed/po podmianie + raport (decyzja koordynatora o przebiegu diagnostycznym).
3. P-1223…; `docs/programista/im3.md`; verify kod 0 → `docs/programista/im3-verify.txt`; commit, push. Przegląd ścieżki wrażliwej (zapis rysunku) przez niezależnego subagenta.

## Zakazy
Tylko U12/zapis zakreśleń; nie osłabiasz testów (P-091 9a); bez workflowów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' a46425fd..HEAD`. GitHub tylko przez `gh api` (REST).
