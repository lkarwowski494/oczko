# PB2 — rola 08 (z zadaniami 10): build próbny U7-B „1.0.3 (1265)” do sprawdzenia na urządzeniu (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzja: KO-267 (zgoda właściciela). Pula P: **P-1206…P-1208**. Kontekst: od 30% kończysz krok, stan w `docs/programista/pb2-stan.md`, push, PRZEKAZANIE.

**Zgoda właściciela (2026-11-30 ok. 16:45 UTC, czat koordynatora, dosłownie): „A”** — na pytanie: osobny build testowy „1.0.3 (1265)” z kodu 1.0.2 + prototyp karty, opis „PRÓBA U7-B — NIE WYSYŁAĆ DO RECENZJI”, ~10 min właściciela, dwa zatwierdzenia `release`, wygaszenie po zrzutach. Zgoda obejmuje przygotowanie; samo uruchomienie przebiegów (dispatch) robi koordynator.

## Rola
08-programista, tryb fix (z zadaniami wydania roli 10 wg ADR-0038 pkt 6–7). Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-267 --plik <scratchpad>/08-fix.md`; przeczytaj w całości. Jeśli moduł wydania roli 10 jest potrzebny (podpis, numer, ASC) — dołóż go do assemble i zgłoś.

## Start
Gałąź `claude/proba-u7b-2026-11-30` od **3258b386cc2df08818df549930fdbdde5644efcf** (kod 1.0.2 = build 1261; NIE od integracji — migracja 0003 zablokowałaby bazę właściciela, ADR-0038). Wejście (czytaj z integracji `origin/claude/youthful-pasteur-kx83sn`): `docs/architektura/adr/` ADR-0038 (pkt 1–7: M1/M2/M3, `staleDate` = start+120 s, log `ActivityState`, flaga kompilacji `OCZKO_PROTOTYP_B`, numer 1265 jawnie, wersja 1.0.3, odróżnienie i wygaszenie), P-1186, P-1192, prototyp PB1 (gałąź PB1 / `docs/architektura/eksperymenty/1-0-2/prototyp-b-*`), `.github/workflows/testflight.yml`, `docs/wydanie/lista-1-0-2.md`, KO-249/P-1151 (numeracja).

## Ograniczenia, które musisz rozwiązać (i opisać)
- `workflow_dispatch` działa tylko dla workflowu obecnego na `main` (P-319) — nowy plik workflowu nie uruchomi się bez scalenia na `main` (zgoda właściciela). Preferuj wariant bez zmiany `main`: `testflight.yml` z gałęzi próby (dispatch na ref gałęzi używa pliku z tej gałęzi) z wejściem/zmienną dla flagi i numeru 1265 — sprawdź i udokumentuj.
- Bramka `bramka` wymaga zielonego „Jakość · iOS” na SHA gałęzi albo `pomin_bramke_e2e` z powodem (ścieżka awaryjna). Dla buildu próbnego (nie do recenzji) zaproponuj wariant i powód; decyzja koordynatora.
- Gałąź musi być dopuszczona w środowisku `release` (krok właściciela) — podaj dokładną nazwę.
- Numer 1265 < kandydat 1.0.3 z testflight.yml (run 27 = 1271); `kontrola-ipa.sh` / „numer większy od ostatniego w ASC” — 1265 > 1261 OK; potwierdź.

## Zadania
1. Prototyp karty za flagą `OCZKO_PROTOTYP_B` (w wydaniu brak kodu), wersja 1.0.3, numer 1265, opis/„Co testować” „PRÓBA U7-B — NIE WYSYŁAĆ DO RECENZJI”; testy, które da się uruchomić bez macOS (swift test pakietów, verify).
2. Instrukcja dla właściciela ≤ 10 min (`docs/jakosc/test-fizyczny/proba-u7b.md`): instalacja 1265, 2 przebiegi, co zrzucić, jak wygasić build; kryterium TAK/NIE wg ADR-0038.
3. **Raport przed pushem kodu (≤ 10 linii):** wariant uruchomienia (plik, wejścia), bramka, krok właściciela (gałąź w `release`). Potem P-1206…; `docs/programista/pb2.md`; verify kod 0 → `docs/programista/pb2-verify.txt`; commit, push.

## Zakazy
Nie dotykasz integracji ani `main`; bez dispatchu i bez ASC (robi koordynator za zgodą); bez scalania; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz). GitHub tylko przez `gh api` (REST).
