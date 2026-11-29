# FX4 — raport (08 fix; KO-258; 2026-11-29)

Gałąź `claude/fx4-zakreslenia-restart-2026-11-29` od a86117f4. Decyzje: P-1174…P-1177 (`docs/decyzje.md`).

**Znalezisko:** PU-008 (scen. 100) po restarcie pokazuje 1 zakreślenie zamiast 2 (Jakość · iOS 46194765775, cz. 4 iPhone, att. 1, krok 74); przed restartem 2. **Klasa:** D (defekt), utrata ostatniej kreski w oknie zapisu; realny, ≤ 1 s.

## Hipotezy
| | Hipoteza | Potwierdza | Obala | Stan |
|---|---|---|---|---|
| H1 | zabicie procesu przed zegarem zapisu 1 s (ADR-0012) | kod `zaplanujZapis` (`WidokWzoru.swift`), `restart-dzis.yaml` = `stopApp`; zielony run bez zmiany kodu | plik oczekujący z 2 kreskami po restarcie | najbardziej prawdopodobna, niewykazana na urządzeniu |
| H2 | ścieżka ZA1 zapisuje złą liczbę kresek | — | `doKolejki` bierze `rysunki[s]` (2 kreski po ZA1); ekran w kroku 58 pokazywał 2 | obalona z kodu |
| H3 | odzysk JS wybiera starszy plik | mtime (`najnowszeOczekujace`) | wybór najnowszego pliku; zapisy strony po kolei (`wKolejceKlucza`) | brzegowa (remis mtime) |

## Zmiana
- `PolitykaZapisuRysunku` (czysta, pakiet) + podpięcie w `WidokWzoru.swift`: zapis od razu po zatwierdzeniu kreski/cofnięciu, po pociągnięciu; `willTerminate` → zapis.
- Panel E2E: `; saved: strona=N zakreslenia=K` (ostatni zapis pliku).

## Dowody
- Czerwony przed poprawką: `docs/programista/fx4-swift-czerwony.txt` (4 porażki asercji na zaślepce). Zielony po: `swift test` 38/38.
- verify: `docs/programista/fx4-verify.txt`.

## Otwarte
- Skutek na urządzeniu — przebieg iOS cz. 4 iPhone [DO USTALENIA]; panel „saved” pokaże zawartość dysku przed restartem.
- Typy `WidokWzoru.swift` (UIKit/PencilKit) tylko bramka iOS w CI (`swiftc -parse` ok).
