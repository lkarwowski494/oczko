# WY6 — rola 10 build: protokół testu F 1281 słowami właściciela, `recenzja 1281` kod 0 (2026-12-14)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: sonnet. Pułap: 3 USD (STOP 3,9). Decyzja: KO-282. Pula P: **P-1243…P-1245**. Kontekst: od 30% kończysz krok, push, PRZEKAZANIE.

## Rola
10-wydanie, tryb build. Prompt: `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 10-wydanie --tryb build --zadania KO-282 --plik <scratchpad>/10-build.md`; przeczytaj w całości. Precedens: `polecenia/WY5.md` na `koordynacja` (format wpisów `pominięte:` w `1261.md`, commit d7fa1e1f).

## Start
Gałąź `claude/wy6-protokol-1281-2026-12-14` od **d7fa1e1f** (= integracja `claude/youthful-pasteur-kx83sn` = `claude/wydanie-1-0-3`; tag `v1.0.3-b1281`; inny HEAD — zgłoś). `npm ci`.

## Słowa właściciela (czat koordynatora, 14.12.2026, UTC; cytuj dosłownie, bez poprawiania pisowni)
- ok. 12:19 (o PU-008, po pytaniu A „zostaw” / B „pomiń, bo są testy automatyczne”): „B - zaktualzuj liste do testu”
- ok. 12:21 (punkt A1 instrukcji = PU-002 aktualizacja z TestFlight bez utraty danych): „Ja moge potwierdzic ze swojej strony ze zainstalowalem aktualizacje i nie utracilem danych, wszystko sie przenioslo.”
- ok. 12:22: „A1 okk, A2 i A3 pomijamy. B2-B8 pomijamy.”
- ok. 12:23 (powód pominięcia): „pomijam wszystko, bo grupa z FB przetestuje”

## Zadania
1. **`docs/jakosc/test-fizyczny/1281.md`** — tabela wyników (70 PU klasy F + PU-008, jeśli jest w tabeli):
   - **PU-002** → `zrobione: „Ja moge potwierdzic … wszystko sie przenioslo.” (właściciel 14.12.2026)` — pełny cytat.
   - **PU-008** (jeśli w tabeli) → `pominięte: właściciel 14.12.2026: „B - zaktualzuj liste do testu” (opcja B: pomiń, bo są testy automatyczne)`.
   - **każda pozostała pozycja** (w tym PU-363: część danych potwierdzona cytatem A1, część celu oczek nie testowana) → `pominięte: „pomijam wszystko, bo grupa z FB przetestuje” (właściciel 14.12.2026; „A1 okk, A2 i A3 pomijamy. B2-B8 pomijamy.”)`.
   Format tak, jak czyta go `scripts/jakosc/bramka-przypadki-uzycia.mjs` (wzór: `1261.md` z WY5). Bez zmiany skryptu, `wyjatki.json` ani klas w katalogu.
2. **P-1243** w `docs/decyzje.md`: wynik testu F 1281 — cytaty jak wyżej z godzinami; ryzyko nazwane (zasada wspólna 7): A3/PU-365 — scenariusz automatyczny `126-pu-371-ipad-skala-szerokosc` (PU-371, tag `oczekujacy`) czerwony 2× w Jakość · iOS 49163154874, więc skala iPada na szerokość niepotwierdzona ani automatem, ani na urządzeniu; zmiany 1.0.2 z ekranu blokady (PU-126, PU-346…PU-351) nie były testowane na urządzeniu; kontrola zastępcza: sygnały z grupy FB po wydaniu (koordynator zbiera). Odnotuj, że automat potwierdził PU-367 (cel oczek, scen. 125), PU-057 (Word, scen. 119) i PU-372 (pas zakreślacza) w tym samym przebiegu.
3. Gotowe: `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1281` **kod 0** (z pobranym tagiem `v1.0.3-b1281`: `git fetch origin 'refs/tags/v1.0.3-b1281:refs/tags/v1.0.3-b1281'`; kod wyjścia bez potoku: `…; echo kod=$?`) i `POMIN=true node scripts/jakosc/bramka-przypadki-uzycia.mjs bramka` kod 0 → `docs/wydanie/wy6-bramka.txt`. `npm run verify` kod 0 (tail do `docs/wydanie/wy6-verify.txt`). Commit, push.

## Zakazy
Bez kodu aplikacji, testów i logiki bramek; bez workflowów; bez dispatchu, ASC, tagów; bez scalania i przesuwania integracji (robi koordynator); nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Wyników nie wpisujesz z własnej oceny — tylko cytaty powyżej. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' d7fa1e1f..HEAD`. GitHub tylko przez `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 8 linii)
SHA, pliki, kod `recenzja 1281` i `bramka`, verify, P-…, koszt.
