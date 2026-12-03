# ES6 — rola 07 fix: run 46926405029 (ed17cd43) — odczyt paneli diagnostycznych zakreśleń (P-1224) i klasyfikacja czerwieni cz. 3 (2026-12-03)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzja: KO-276. Pula P: **P-1227…P-1230**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/es6-stan.md`, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix, moduł `e2e-mobilne`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --moduly e2e-mobilne --zadania KO-276 --plik <scratchpad>/07-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/es6-diag-1-0-3-2026-12-03` od **ed17cd43** (integracja: 1.0.3 + panel diag IM3). Wejście: run **46926405029** — attempt 2: cz. 1–2 iPhone i iPad success; attempt 3: cz. 4 success (PU-296, PU-372, BR-WZR-008/S1 zielone), **cz. 3 failure (exit 2)**: bramka — `107-pu-288` (2×: miniatura, potem arkusz udostępniania) i `55-br-lic-007-s1-powtorzenie` (asercja wartości „18”, bez ponowienia P-091 9a); informacyjnie PU-292 („1 highlight” fałszywe, potem `licznik-wzor`), PU-358. Odniesienie: run 46843622173 (f45a1a24 = ten sam kod aplikacji bez panelu) — 55 i 107 zielone. Artefakty `e2e-czesc-*-iphone` z attempt 2 i 3 (pobierz do scratchpada, rozpakuj tylko potrzebne katalogi). Jak czytać panel: `docs/programista/im3.md` „Dla koordynatora”; wcześniej `docs/jakosc/es5-e2e.md` §3a.

## Zadania
1. **Panele diag** (`e2e-wzor-rozjazdy` „; diag: …”, `e2e-wzor-ostatnia-kreska` „g h op oryg”) w scen. 26, 100, 101 (PU-296), 102 (PU-292), 127 (PU-372): tabela wartości; rozstrzygnij P-1224 — czy pas „wysokosc=8” jest niewidoczny (wada aplikacji U12) i czy kreski B giną w aplikacji (zdarzenia płótna/podmiany) czy nie docierają (maszyna). **Raport od razu (≤ 10 linii).**
2. Klasyfikacja 55 i 107 (krok, asercja, zrzut, porównanie z 46843622173): (b) regresja ed17cd43 (diff IM3 — tylko panel diag; uzasadnij) czy (c).
3. Rekomendacja dla koordynatora (≥ 2 opcje z kompromisem). Sama nic nie uruchamiasz. P-1227…; `docs/jakosc/es6-e2e.md`; verify kod 0 → `docs/jakosc/es6-verify.txt`; commit, push.

## Zakazy
Bez kodu aplikacji; bez workflowów; nie osłabiasz scenariuszy; bez scalania, dispatchu, re-run; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' ed17cd43..HEAD`. GitHub tylko przez `gh api` (REST).
