-- Oczko · migracja 3 (1.0.3): cel liczby oczek, ZM-30 (ADR-0039 reguła 1, P-1187). Zwykła migracja w transakcji (ADD COLUMN, bez przebudowy tabeli).
-- `cel_oczek` jest lokalny (icloud-tabele.json: licznik.pomin, jak `krok`); wyzwalacz licznik_icloud_u ma jawną listę kolumn bez `cel_oczek`.
-- NULL = brak celu (jak czesc.cel_rzedow); bez CHECK krzyżowego z `rodzaj` (reguła 2: zmiana rodzaju rekordem z iCloud nie może być odrzucona).
ALTER TABLE licznik ADD COLUMN cel_oczek INTEGER CHECK (cel_oczek IS NULL OR cel_oczek >= 1);
