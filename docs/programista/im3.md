# IM3 — raport 08 fix: U12, druga kreska zakreślacza (PU-292) i wysokość pasa 8 pt · 2026-12-02

Polecenie: `docs/koordynacja/polecenia/IM3.md` (gałąź `koordynacja`, KO-275). Prompt: `prompts` @af4c0a8, `assemble.mjs 08-programista --tryb fix --zadania KO-275`.
Gałąź `claude/im3-u12-druga-kreska-2026-12-02` od a46425fd. Decyzje: P-1223, P-1224 (P-1225, P-1226 wolne).

## Klasyfikacja
| ID | Rodzaj | Wynik |
|---|---|---|
| KO-275 / PU-292 „2 highlights” | D (do wykazania) | **niewykazana** bez macOS: kod, atrapa (10/10) i ślad z artefaktu przeczą hipotezie A; kod zapisu bez zmian, dodany panel diagnostyczny (P-1223) |
| „wysokosc=8” vs g = 18 | D/P (04/05) | osobna różnica (127: 20 i pas widoczny; 102: 8 i pasa nie widać); [DO USTALENIA], panel `g h op oryg` (P-1224) |

## Dowody
- **Kod** (`modules/oczko-wzor/ios/WidokWzoru.swift`, odczyt na a46425fd). `naprawPlotna` czyta `rysunki[s]` w chwili wykonania, ponawia przy `wUzyciu` i nie przypisuje, gdy płótno ≠ dane (P-1215). `PolitykaKreski.akcja` daje `prostujIDopisz` dla płótno = dane + 1 bez względu na `czekaNaPodmiane`, a `echo` tylko przy płótno = dane. Żadna ścieżka nie zdejmuje zatwierdzonej kreski B z danych.
- **Atrapa** `docs/programista/im3-atrapa/` (IM2 + `sym-ab.swift`): W1–W5 × {fala, prosta 0°} = 10/10 OK na a46425fd (uruchomione przed zmianą kodu) i po zmianie (`wynik.txt`; atrapa IM2 bez regresji 10/10). Ograniczenie: atrapa nie odtwarza PencilKit, np. anulowania trwającego pociągnięcia przez przypisanie `drawing`.
- **Artefakt** `e2e-czesc-3-iphone` (run 46843622173 att. 2, scratchpad, nie w repo), scen. 102:
  - `commands.json`: swipe A 11:53:16.299–18.082; „1 highlight” OK o 18.083; swipe B 18.285–19.929; krok 42 FAILED po 17,5 s. Przerwa między kreskami to 0,2–1 s, a nie 1,6 s.
  - Hierarchia step-042: „stroke mismatches: 0” bez „; saved: …”. Po A nie było więc drugiego `onZakreslenia`, a każda gałąź delegata poza echem wysłałaby je. Pewność średnia: zależy od tego, czy zapis A ustawił `ostatniZapis` przed B.
  - Zrzut step-042: na stronie nie ma pasa ani z A, ani z B.
- **Porównanie (cz. 4, scen. 127, ten sam run):** po kresce prostowanej druga (krótka) policzona („2 highlights” OK); panel „wysokosc=20”, pas widoczny na `pu-z17-pas-poziomy`.

## Zmiany (diagnostyka, bez zmiany zachowania danych)
- Pakiet: `DiagnostykaKresek.swift` + `DiagnostykaKresekTests.swift` (3 testy; `swift test` 45 → 48).
- `WidokWzoru.swift` (tylko liczniki):
  - `diag.zdarzenie` w delegacie (echo przypisania i akcja `PolitykaKreski`);
  - zgłoszenie przy echu U12 (przed nim nadal `return` przed historią);
  - w `naprawPlotna` liczba kresek płótna i danych przy podmianie wykonanej i pominiętej;
  - `canvasViewDidBeginUsingTool` liczy, `canvasViewDidEndUsingTool` liczy i zgłasza;
  - `onZakreslenia` + `diag`; `onKreska` + `g h op oryg`;
  - zerowanie w `ustawDokument`.
- JS: panel `e2e-wzor-rozjazdy` „…; diag: …”, panel `e2e-wzor-ostatnia-kreska` „… g= h= op= oryg=”. W wydaniu `diag` jest zerowane przed stanem, więc dodatkowe zdarzenia nie zmieniają stanu (`WzorWidokNatywny.tsx`). Typy w `modules/oczko-wzor/index.ts`, opis w `e2e/README.md`.
- Atrapa IM2: `atrapa.swift` dostaje `diag` i pusty `zglosZakreslenia`, a `uruchom.sh` kompiluje `DiagnostykaKresek.swift` (fragment delegata używa ich od IM3).

## Testy przed → po
| Test | Przed (czerwony, powód) | Po |
|---|---|---|
| `DiagnostykaKresekTests` (3) | zaślepka: „("") is not equal to ("zd=0 t=0 …")” — `im3-czerwony-swift.txt` | 3/3; pakiet 48/48 |
| panele JS (3 nowe w 2 plikach) | „Received: "kierunek=poziomo wysokosc=8"”, „… saved: strona=0 zakreslenia=1” bez `diag` — `im3-czerwony-js.txt` | 10/10 |
| `widok-wzoru-podmiana-u12` IM3 (3 nowe, statyczne) | na WidokWzoru.swift z a46425fd: 3 ✕ — `im3-czerwony-statyczny.txt` | 6/6 |
| `widok-wzoru-rozjazd-cofniecie-za1` | — | 2 wyrażenia rozszerzone o `diag` (dokładne dopasowanie nowej postaci, nie poluzowanie) |
| atrapa W1–W5 | 10/10 (wada niewykazana) | 10/10 |
| `widok-wzoru-odswiezenie-plotna` (10-wydanie-019) | czerwony po zmianie (zgłoszenie przeglądu) | wyrażenie = dokładna nowa forma `{ diag.zdarzenie(nil); return }`, kolejność echo < historia nadal sprawdzana; 10/10 |
| verify | — | kod 0: 793 zestawy, 8739 testów (`docs/programista/im3-verify.txt`) |

PU-008, PU-372: oczekiwany wynik bez zmian (scenariusze nietknięte; regex 127 `.*kierunek=poziomo.*` pasuje do nowego formatu).

## Dla koordynatora: przebieg diagnostyczny (decyzja koordynatora)
Scen. 102 (cz. 3) i 127 na tym buildzie. Odczyt z hierarchii kroku 42 przy porażce:
- `b`/`k` po B bez zmian i `zd` bez zmian → dotyk XCUI nie stał się kreską PencilKit (hipoteza B, maszyna).
- `b`, `k` wzrosły, `zd` bez zmian → PencilKit zaczął pociągnięcie, ale go nie zatwierdził.
- `zd` wzrósł z `e` albo `z` → kreska doszła do delegata i zginęła w logice: wada → test czerwony w atrapie z tą kolejnością.
- `pom>0` z `ost=2:1` → podmiana czekała na kreskę niezatwierdzoną (strażnik P-1215 działał).
- Wysokość: `g`, `h`, `op`, `oryg` w 102 vs 127.

## Czego nie zrobiono
- Kompilacja dla iOS (Linux): `swiftc -parse` OK, a fragment delegata skompilowany z atrapą. Pierwsza kompilacja nastąpi na `macos-26`.
- Zrzuty: zmiana widoczna tylko w panelach E2E (bez nowego elementu interfejsu).
- PU w katalogu bez zmian: panel diagnostyczny nie jest funkcją użytkownika.

## Ścieżka wrażliwa (zapis rysunku)
Przegląd niezależnego subagenta (diff a46425fd..stan roboczy, zasady 10–14, bez mojego rozumowania): **P0 brak; 1 × P1** — test statyczny `tests/wydanie/widok-wzoru-odswiezenie-plotna.test.ts:73` szukał starej linii echa (`{ return }`), więc verify byłby czerwony. **Naprawione** dokładną nową formą wyrażenia, bez poluzowania; kolejność echo przed historią nadal sprawdzana; verify kod 0. Recenzent potwierdził: dane, historia, zapis, podmiana i strażnik P-1215 bez zmian; dodatkowe `onZakreslenia` w wydaniu nie zmieniają stanu JS (`diag` zerowany, ta sama liczba); `DiagnostykaKresek` kompiluje się w podzie (glob `Pakiet/Sources`); regexy ZA1 nie są słabsze; brak sekretów i danych osobowych.
