# JK8 → 08: paczka dla ADR-0042 (opcja A, KO-298)

Rola 07 (fix), 2026-12-20, gałąź `claude/jk8-ekran-blokady-2026-12-20` od b0645b5f. Kodu aplikacji nie zmieniałem. Decyzje: P-1282…P-1285.

## 1. Co zmienić w kodzie (08)
Jedna linia w `targets/widget/_shared/Stuknij.swift`, w `struct OczkoStuknij` (np. po `static var isDiscoverable`):
```swift
static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed
```
Bez zmian: nazwa typu, `@Parameter(title: "Kind") var rodzaj: String`, `init()`, `init(rodzaj:)`, `perform()` (X-DZ-10, ADR-0008 (4)). Dokładnie jedna deklaracja `var` albo `let` w pliku, tylko w tym typie, nie w komentarzu.

## 2. Które testy mają zazielenieć
| Test | Gdzie dziś | Stan dziś | Po zmianie |
|---|---|---|---|
| K1 `PU-126 K1 (ADR-0042): Stuknij.swift ma w OczkoStuknij dokładnie jedną jawną deklarację…` | `tests/akceptacja/kontrole/intencja-polityka-uwierzytelniania.test.ts` | **czerwony na asercji** (`{wPliku: 0, wTypie: 0}` ≠ `{1, 1}`; `npm run test:akceptacja`: asercja 1, zielony-ok 4) | zielony |
| 4 próbki kontrolera `[ZIELONY-OK: próbki kontrolera]` | ten sam plik | zielone (sprawdzają pomocnika, nie plik aplikacji) | zielone |
| Migawka X-DZ-10 | `tests/narzedzia/intencja-migawka.test.ts` | zielony | zielony, **bez zmian** |
| K2 / X-DZ-16 `XCTAssertEqual(OczkoStuknij.authenticationPolicy, .alwaysAllowed)` | `tests/wspolne/xctest-specyfikacja.md` (specyfikacja) | brak celu, brak testu | zielony w macOS (08 pisze cel i test; opcje a/b i rekomendacja w specyfikacji, P-1284) |
| K3 (metadane App Intents w xcarchive) | — | [DO USTALENIA] (08 z 10, zrzut z archiwum 1302 i z buildu z A, potem skrypt) | wg ADR-0042 |
| K4 (urządzenie) | `docs/jakosc/przypadki-uzycia.md` PU-126 | czeka na build z A | wynik właściciela: „przeszło” → ZAL-030 potwierdzona; „Face ID” → opcja B |

## 3. Kroki w commicie 08 (kolejność)
1. Dopisz linię z pkt 1.
2. Przenieś test K1 (funkcje `bezKomentarzy`, `cialoOczkoStuknij`, `liczDeklaracje`, `kontrolaPolityki`, test główny i `describe` z próbkami) do `tests/narzedzia/intencja-migawka.test.ts` pod istniejącą migawką; ścieżka `PLIK` tam jest `../../targets/widget/_shared/Stuknij.swift` (inny poziom niż w `tests/akceptacja/kontrole/`). Usuń plik z `tests/akceptacja/kontrole/`.
3. `npm run test:akceptacja` (po przeniesieniu: „brak testów oczekujących”, kod 0; raport `docs/jakosc/e3/akceptacja-wynik.md` regeneruje się), `node docs/jakosc/narzedzia/tabela-08.mjs --wynik docs/jakosc/e4/tabela-08.md` (wiersz kontroli natywnej znika), `npm run verify`.
4. Nie ruszaj migawki X-DZ-10 (zmiana = zmiana kontraktu, 05).
5. Test K2 (cel XCTest) w osobnym kroku po wyborze celu; `jakosc-ios.yml` jest w gestii roli 08/10, nie tej paczki.

## 4. Dowody (07, 2026-12-20)
- Czerwień: `npx jest -c jest.akceptacja.config.js` → 1 nieudany (asercja), 4 zielone.
- Wzorzec odniesienia (linia z pkt 1 wstawiona w scratchpadzie i cofnięta): K1 zielony, migawka X-DZ-10 zielona, `node scripts/natywne/kontrola-swift.mjs` 0 błędów.
- Mutanty na pliku odniesienia: `.requiresAuthentication` zamiast `.alwaysAllowed` → czerwony; nazwa właściwości `authPolicy` → czerwony. Próbki: komentarz `//` i `/* */` z tekstem deklaracji, `let`, deklaracja podwójna i poza typem rozróżnione.
- Czego K1 nie dowodzi: zachowania systemu na zablokowanym iPhonie. ADR-0042 (H1): dokumentacja WidgetKit i App Intents jest sprzeczna; rozstrzyga tylko K4 (urządzenie).

## 5. Otwarte
- Numer buildu z A dla K4: [DO USTALENIA] (po wdrożeniu).
- Typ i wartość domyślnej implementacji `authenticationPolicy` w SDK Xcode 26 (czerwień K2 na dzisiejszym kodzie): [DO USTALENIA na macOS].
- Wersja sklepowa użytkowniczki (1.0.3 albo 1.0.1) i czy w protokołach 1221–1302 PU-126 robiono patrząc na telefon: [DO USTALENIA] (ADR-0042 H5).
