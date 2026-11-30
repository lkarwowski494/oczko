# 0039. Cel liczby oczek (U8-A): kolumna `licznik.cel_oczek` (NULL = brak celu) w migracji 0003, lokalna w 1.0.3 jak `krok`; kopia i przywracanie przez archiwum bez zmian formatu
Data: 2026-11-30 · Status: **przyjęta** (koordynator M9, 2026-11-30, bez weta; P-1187) · Rola: 05 (fix AR2; KO-265, ZM-30) · Zależy od: ADR-0004, ADR-0005, ADR-0027, ADR-0036 (K1), OP-38 (`docs/architektura/1-0-2-stan.md:9`), P-1181

## Kontekst i problem
U8-A (F-04): licznik typu „Oczka” może mieć cel („48 / 64”). Pola nie ma (`docs/architektura/schemat.sql:53-68`). Wartość: liczba całkowita > 0 albo brak; znaczenie tylko dla `rodzaj = 'oczka'`. Wymagania: migracja w transakcji z testem na kopii bazy 1.0.2; 1.0.2 na drugim urządzeniu nie gubi ani nie nadpisuje celu (ADR-0008 (4)); kopia i przywracanie zawierają cel (F-31, F-32).

## Czynniki decyzji
- Analogia w Oczku (P-087, „najpierw jak było”): `krok` (ADR-0036 K1, P-1097 przyjęte) — kolumna w `licznik`, `ADD COLUMN`, lokalna (`icloud-tabele.json` `licznik.pomin`), bez zmian CloudKit. Trening nie ma iCloud ani analogii.
- Synchronizacja nowego pola wymaga pola w `cloudkit/schemat.ckdb` i wdrożenia Development → Production przez właściciela **przed** wysyłką buildu; bez wdrożenia zapis rekordu `Licznik` z nieznanym polem w Production się nie uda — ryzyko dla synchronizacji wszystkich liczników (ADR-0036 K3).
- Kod (przeczytany 2026-11-30): kolumny `pomin` nie jadą w rekordzie (`src/domena/icloud/odwzorowanie.ts:33-37`), są pomijane przy odbiorze (`:47`) i nie są zerowane, gdy brak ich w rekordzie (`src/dane/repozytoria/icloud.ts:137`: `!t.pomin.includes(k)`). Wyzwalacz `licznik_icloud_u` ma jawną listę kolumn (`src/dane/migracje/0001.sql:280`), więc nowa kolumna nie trafia do skrzynki.
- Archiwum `.oczko` i kopia ratunkowa to cała baza (`VACUUM INTO`, `src/dane/archiwum.ts:1`), a przywracanie migruje starszą bazę (`src/dane/archiwum.ts:192`) i odrzuca nowszą (`:147`, `wersja_nowsza`).
- ADR-0027: nowa kolumna synchronizowana domyślnie `NOT NULL DEFAULT` (C); NULL wymaga `wersja_schematu` w rekordzie (A). Kolumna lokalna nie podlega tej regule.
- Typ licznika można zmienić także z iCloud (rekord z innego urządzenia zmienia `rodzaj`, a `cel_oczek` lokalny zostaje), więc CHECK łączący cel z rodzajem łamałby odbiór rekordu.

## Rozważane opcje
- **L (lokalna):** `ALTER TABLE licznik ADD COLUMN cel_oczek INTEGER CHECK (cel_oczek IS NULL OR cel_oczek >= 1);` + `"cel_oczek"` w `licznik.pomin`.
- **S-C (synchronizowana, reguła C):** `cel_oczek INTEGER NOT NULL DEFAULT 0 CHECK (cel_oczek >= 0)`, 0 = brak; pole `cel_oczek` w `schemat.ckdb`; wdrożenie Production przez właściciela przed buildem.
- **S-A (synchronizowana, reguła A):** NULL = brak; pole w `schemat.ckdb`, `wersja_schematu` w każdym rekordzie, `od_wersji` w kontrakcie; wdrożenie Production.

## Decyzja
**L.** Spełnia wymaganie zgodności z 1.0.2 bez żadnej zmiany ścieżki iCloud (1.0.2 nigdy nie widzi pola, więc nie może go zgubić ani nadpisać), bez kroku właściciela w CloudKit Console i z gotową infrastrukturą migracji, jak `krok`. NULL jako „brak” jest zgodny z istniejącym `czesc.cel_rzedow` (`docs/architektura/schemat.sql:45`).

**Reguły dla 08 i 07:**
1. **Migracja 0003** (`src/dane/migracje/0003.sql`, zwykła, w transakcji runnera, bez przebudowy): `ALTER TABLE licznik ADD COLUMN cel_oczek INTEGER CHECK (cel_oczek IS NULL OR cel_oczek >= 1);` → `WERSJA_SCHEMATU = 3`; `schemat.sql`, `dane.md` i `icloud-tabele.json` (`licznik.pomin` += `"cel_oczek"`) w tym samym commicie; `sql.ts` z generatora.
2. **Bez CHECK krzyżowego z `rodzaj`** (mutant w próbie: zmiana rodzaju rekordem z iCloud odrzucona). Reguła „cel tylko dla oczek” jest w domenie: przy `rodzaj ≠ 'oczka'` cel się nie wyświetla i nie liczy, a formularz go nie zapisuje. Aplikacja dziś nie zmienia `rodzaj` istniejącego licznika (`grep -rn "SET rodzaj" src/przypadki-uzycia src/dane` → tylko `src/przypadki-uzycia/zapas.ts:85`, inna tabela), więc jedna reguła (domena ignoruje cel innych rodzajów) wystarcza dla obu źródeł zmiany.
3. **Porównanie to czysta funkcja domeny** `stanCelu(wartosc, cel) → 'brak' | 'ponizej' | 'rowny' | 'powyzej'` z różnicą (wektory CE w `docs/architektura/1-0-3.md`); wygląd i teksty: 04.
4. **Zapis celu** przez port bazy w jednej kolejce (ADR-0002), UPDATE kolumny; bez zdarzenia w `zdarzenie` (cel to ustawienie, nie liczenie: nie dotyka limitu dni, P-1181 „02: bez zmian”).
5. **Kopia i przywracanie:** bez zmiany formatu archiwum (`WERSJA_FORMATU_ARCHIWUM` bez zmian; `wersja_schematu` = 3 w manifeście). Archiwum z 1.0.2 (v2) → po przywróceniu cel NULL; archiwum z 1.0.3 w 1.0.2 → `wersja_nowsza` bez zmian danych (jak każda nowsza baza). `zrobPonownie` (`src/przypadki-uzycia/projekt.ts`) kopiuje `cel_oczek` jak `krok`.
6. **Nowe urządzenie przez iCloud** (bez archiwum) dostaje liczniki bez celu — konsekwencja nazwana; powrót: decyzja o synchronizacji `krok` i `cel_oczek` razem (jedno wdrożenie schematu CloudKit, reguła A dla `cel_oczek`, ADR-0027).

### Próba na kopii (2026-11-30, `node docs/architektura/eksperymenty/1-0-3/migracja-0003.mjs`, `node:sqlite` 3.54.1, `tests/bazy/v1.db` + 0002 = schemat 1.0.2) → kod 0, 19/19
- liczności 21 tabel bez zmian; `integrity_check = ok`; `foreign_key_check` pusty; `user_version` 2 → 3;
- 9/9 liczników: `cel_oczek` NULL, `wartosc`, `krok`, `rodzaj`, `znaczenie`, `zmieniono_ms` bez zmian;
- CHECK: 64 i NULL przyjęte, 0 i −1 odrzucone;
- zmiana `cel_oczek` nie dopisuje `zmiana_icloud`, zmiana `nazwa` dopisuje (kontrola);
- UPSERT rekordu z 1.0.2 (nazwa i rodzaj zmienione, bez `cel_oczek`) zostawia cel 70;
- `VACUUM INTO` zawiera cel i `user_version` 3;
- przerwana 0003 → ROLLBACK, wersja 2, bez kolumny; mutant CHECK krzyżowego zabity.

### Konsekwencje
- Dobre: zero zmian iCloud i CloudKit; zero kroków właściciela; cel w kopii, przywracaniu i „zrób ponownie”; zgodność z 1.0.2 z konstrukcji.
- Złe: cel nie przechodzi na drugie urządzenie (iPad ↔ iPhone) przez iCloud; druga migracja po wydaniu (koszt mały: `ADD COLUMN`).
- Od czego zależy: projekt 04 (pole, „48 / 64”); weto koordynatora (S-C/S-A, gdy synchronizacja ważniejsza niż krok właściciela).

### Potwierdzenie
- 07: `tests/dane/` — migracja 0003 na kopii bazy **każdej wydanej wersji schematu** (v1 → 3 i v2 → 3; wzorzec `tests/bazy/v2.db` = v1 + 0002 z licznikiem „Oczka” i `krok = 2`), liczności, `integrity_check`, `foreign_key_check`, wersja, ponowne uruchomienie (ARCH-09); test odbioru rekordu `Licznik` bez `cel_oczek` (cel zostaje) przez `zastosujPartie` na `node:sqlite`; test wysyłki: `zaleglosci` nie zawiera `cel_oczek`.
- Kontrola repo: `cel_oczek` w `icloud-tabele.json` `licznik.pomin` i brak w `cloudkit/schemat.ckdb`.
- ARCH-08, ARCH-09, ARCH-10 (kopia), ARCH-11 (przywracanie).

## Opcje: zalety i wady
### L — zalety: jak `krok`; bez CloudKit; bez kroku właściciela · wady: brak celu na drugim urządzeniu
### S-C — zalety: cel na wszystkich urządzeniach; bez `wersja_schematu` · wady: wdrożenie Production przez właściciela przed buildem (bez niego ryzyko synchronizacji liczników); 0 jako „brak” rozjeżdża się z `cel_rzedow`
### S-A — zalety: cel na wszystkich urządzeniach, NULL jak `cel_rzedow` · wady: wdrożenie Production + pole `wersja_schematu` w każdym typie rekordu i kod odbioru (największy koszt, pierwsza taka migracja)
