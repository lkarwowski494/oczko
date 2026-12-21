# Sonda AlarmKit do TestFlight bez tagu wydania (WY10, rola 10; KO-309, P-1310…P-1313)

Cel: build sondy (ADR-0044 §2, kod IM7 na `claude/sonda-alarmkit-2026-12-21`) trafia do testerów wewnętrznych **bez tagu `v*-b*`**, więc nie psuje kontroli 3 bramki wydania 1.0.4 (czyta protokół F najwyższego tagu; incydent 1302, P-1291).

## Opcje (wybór: A, P-1310)

| | Opcja | Za | Przeciw |
|---|---|---|---|
| **A (wybrana)** | wejście `sonda` w `testflight.yml` (bez nowego pliku) | jedna definicja podpisu i wysyłki; numer buildu z tego samego licznika, więc rośnie razem z wydaniami; zmiana ≈ 25 linii, każda za `inputs.sonda`; przy `sonda != true` przebieg identyczny | wymaga strażnika, żeby `sonda` nie była furtką dla wydania (jest: tylko `claude/sonda-*` i powód) |
| B | osobny `testflight-sonda.yml` (kopia ≈ 330 linii) | plik wydania nietknięty | dwie kopie podpisu i wysyłki rozjeżdżają się; własny licznik przebiegów daje numer < 1311, który ostatni-build w App Store Connect odrzuci (trzeba osobnego `PRZESUNIECIE`); drugi plik w regule `release` i w testach |
| C | tag o innej nazwie (np. `sonda-b…`), reszta bez zmian | jedna linia | kontrola 3 nadal czyta protokół 1302 (puste wyniki), więc **sama sonda zatrzymałaby się na bramce**; tag i release GitHub zostają |

## Jak to działa (A)

- `testflight.yml`, wejście `sonda` (boolean, domyślnie `false`). Przy `true`: (1) krok w zadaniu `bramka` sprawdza gałąź `claude/sonda-*` i niepusty `powod` (`node scripts/wydanie/testflight.mjs sonda`); (2) kontrola 3 bramki czyta `docs/jakosc/test-fizyczny/sonda-alarmkit.md` (struktura S-0…S-4, wyniki puste) zamiast protokołu poprzedniego tagu; (3) zadanie `tag` się pomija. Kontrole 1 i 2 oraz bramka „Jakość · iOS” bez zmian; zadanie `build` (podpis, wysyłka, sekrety) nietknięte.
- Wysyłka nadal wymaga `bez_wysylki=false` (domyślnie `true` = przebieg dowodowy). Po teście właściciela: `node scripts/jakosc/bramka-przypadki-uzycia.mjs sonda-wyniki` (kod 0 = wszystkie kroki mają wynik).

## Kolejność dla koordynatora (agent WY10 niczego nie uruchamia)

1. Kod sondy i zmiany WY10 na jednej gałęzi `claude/sonda-alarmkit-2026-12-21` (WY10 leży na `claude/wy10-sonda-2026-12-21` od a48b278c; IM7 przenosi je cherry-pickiem albo scala — workflow biegnie z wybranej gałęzi, więc plik z `sonda` musi być na gałęzi sondy).
2. Właściciel: reguła gałęzi `claude/sonda-alarmkit-2026-12-21` w środowisku `release` (krok niżej).
3. Zielony „Jakość · iOS” na SHA sondy: `jakosc-ios.yml` ma `workflow_dispatch` (P-299), a `push` obejmuje tylko `main` i dwie gałęzie integracji, więc push gałęzi sondy go nie uruchomi: `gh workflow run jakosc-ios.yml --ref claude/sonda-alarmkit-2026-12-21` (domyślny znacznik `[e2e-pelny]`). Bramka szuka przebiegu po `head_sha`, więc każdy kolejny commit na gałęzi sondy wymaga nowego przebiegu.
4. `gh workflow run testflight.yml --ref claude/sonda-alarmkit-2026-12-21 -f sonda=true -f bez_wysylki=false -f powod='sonda AlarmKit ADR-0044 §2'` + Approve `release` przez właściciela.

## Krok właściciela (jedno zdanie)

W Settings → Environments → `release` → Deployment branches dodaj regułę gałęzi `claude/sonda-alarmkit-2026-12-21` (API 403 dla agenta, KO-292), a po teście usuń ją.

## Ryzyka i otwarte

- **Numer buildu:** sonda zużywa numer przebiegu. Plan 1311 dla wydania 1.0.4 = run 31; jeśli sonda pójdzie przed nim, wydanie dostanie ≥ 1321 i obowiązuje wyjątek KO-293 (`git mv 1311.md <numer>.md` po zielonym przebiegu). Sonda po wydaniu 1311 tego nie zmienia.
- **Nie wybieraj buildu sondy do App Review:** w App Store Connect stoi obok buildu wydania pod tą samą wersją 1.0.4 (inny numer). Wysyłając 1.0.4 do recenzji, wskaż build wydania.
- **Kontrola 3 dla wydania 1311 nadal czerwona** z powodu pustych wyników 1302 (osobna sprawa koordynatora, `docs/jakosc/test-fizyczny/1311.md`); WY10 jej nie zmienia.
- `[DO USTALENIA]`: czy `kontrola-ipa.sh` i walidacja Apple przyjmą build z `NSAlarmKitUsageDescription` i nowym celem (sprawdzi pierwszy przebieg `bez_wysylki=true`, jeśli koordynator zechce go najpierw); w ADR-0044 gałąź nazwana `proto/alarmkit-sonda`, w poleceniu KO-309 `claude/sonda-alarmkit-2026-12-21` — obowiązuje druga (wzorzec `claude/sonda-*`).
- Analogia w Treningu (P-315): `lkarwowski494/trening` `.github/workflows/testflight.yml` ma tylko `bez_wysylki` (przebieg dowodowy bez tagu), brak wejścia typu sonda i brak sondy w jego dokumentach; jego `fakty-wlasciciela.md` nie ma wersji iOS właściciela. Rozwiązanie jest więc nowe.
