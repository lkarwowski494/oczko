# IM1 — stan sesji (08 build, 1.0.3; KO-269) · 2026-11-30

Polecenie: `docs/koordynacja/polecenia/IM1.md` (gałąź `koordynacja`). Prompt: `prompts` @af4c0a8, `assemble.mjs 08-programista --tryb build --zadania ZM-30,ZM-33,ZM-34`.
Gałąź `claude/im1-1-0-3-2026-11-30` od f7e689fa. Decyzje P-1209…P-1213 (P-1214 wolne).

## Zrobione
| U | Commit | Wynik |
|---|---|---|
| U8-A (ZM-30) | 4cc7be27 | 39 testów TQ2 czerwone → zielone (główny zestaw), test kompozycji R1; PU-366…PU-370; scen. 125 |
| U13 (ZM-34) | e0053a57 | `swift test` 38 → 41 (SK, ZG, obrót); `WidokWzoru.swift` wg ADR-0041; panel `e2e-wzor-skala`; PU-371; scen. 126 |

verify kod 0 (790 zestawów, 8719 testów): `docs/programista/im1-verify.txt`. Raport: `docs/programista/im1.md`.

## Następny krok: U12 (ZM-33) — nowa sesja (WG-38: przy progu kontekstu IM1 oddaje po U13)
1. Toolchain: `curl -o swift.tar.gz https://download.swift.org/swift-6.0.3-release/ubuntu2404/swift-6.0.3-RELEASE/swift-6.0.3-RELEASE-ubuntu24.04.tar.gz`, rozpakować do `/opt/swift-tc` (`--strip-components=1`), `PATH=/opt/swift-tc/usr/bin:$PATH`; stan wyjściowy pakietu 41/41.
2. Przenieść `tests/akceptacja/swift/OczkoWzorLogikaTests/{ProstowanieKreskiTests,PolitykaKreskiTests}.swift` do `modules/oczko-wzor/Pakiet/Tests/OczkoWzorLogikaTests/` (`WektoryRepo.swift` już tam); czerwień na zaślepce sygnatur (wzór U13: `im1-verify.txt`), potem `ProstowanieKreski.swift` z `docs/architektura/eksperymenty/1-0-3/prostowanie/Sources/Prostowanie/` bez zmian (`cmp`) i `PolitykaKreski.swift` (KR-01…KR-08, `akcja(liczbaDanych:liczbaPlotna:nowaZakreslacza:czekaNaPodmiane:)`).
3. `WidokWzoru.swift`: podmiana kreski w `canvasViewDrawingDidChange`/koniec narzędzia wg ADR-0040 (kontrakt 1–8, jeden wpis historii, reguła echa); PU-008 / `PolitykaZapisuRysunku` (KO-258) bez zmiany wyniku. Pen bez zmian (U12-W9).
4. Panel `e2e-wzor-ostatnia-kreska` (P-1205) jak `e2e-wzor-skala` (zdarzenie diagnostyczne + `src/kompozycja/e2e/*-stan.tsx` + test trasy `/wzor`); szkielet `tests/akceptacja/e2e/pu-z17-*.yaml` → `e2e/scenariusze/127-pu-372-…` (reguły: asercja po akcji, `scrollUntilVisible` przed `licznik-wzor`, tag `stan-licznika` przy podprzepływach z wartością; README testID; `czesci.json`; lista bez pomiaru w `tests/jakosc/e2e-noc-2026-11-02.test.ts:194`).
5. `tests/akceptacja/kontrole/zm33-zm34-swift.test.ts` → `tests/adaptery/` w commicie U12 (po U13 raport akceptacji pokazuje tam „zielony-przed-kodem” dla WektoryRepo i czerwień „4 pliki szkiców” — stan przejściowy). PU-Z17 → PU-372; sekcja „Oczekujące 1.0.3” pusta; `node docs/jakosc/narzedzia/tabela-08.mjs --wynik docs/jakosc/e4/tabela-08.md`.
