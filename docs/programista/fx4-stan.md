# FX4 — stan (08 fix; 2026-11-29)

Gałąź `claude/fx4-zakreslenia-restart-2026-11-29` od a86117f4; polecenie `docs/koordynacja/polecenia/FX4.md` (gałąź `koordynacja`); KO-258; decyzje P-1174…P-1177.

## Zrobione
- Raport 1 (hipotezy + plan) wysłany do koordynatora przed zmianą kodu.
- Test czerwony → zielony: `swift test` pakietu wzoru 33 → 38 testów; czerwień (4 porażki asercji na zaślepce): `docs/programista/fx4-swift-czerwony.txt`.
- Poprawka: `PolitykaZapisuRysunku` + `WidokWzoru.swift` (zapis od razu po kresce/cofnięciu, `willTerminate`), panel E2E „saved: …”.
- verify kod 0: `docs/programista/fx4-verify.txt` (782 zestawy, 8658 testów).

## Otwarte
- Skutek na urządzeniu: przebieg iOS cz. 4 iPhone [DO USTALENIA]; przy czerwonym kroku 74 odczytać panel `e2e-wzor-rozjazdy` („saved: …”).
- `WidokWzoru.swift`: tylko `swiftc -parse`; typy — bramka iOS w CI.
