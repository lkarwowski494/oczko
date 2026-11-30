// U12 (ZM-33, ADR-0040 kontrakt 8, P-1188): parametry reguły 04 (P-1194) z wygenerowanych stałych (`src/konfiguracja.ts` → `StaleWzoru`).
// Osobny plik, bo `StaleWzoru.swift` jest generowany i kopiowany do celu share, który `ProstowanieKreski` nie ma.
extension StaleWzoru {
  public static let prostowanie = ProstowanieKreski.Parametry(
    krotkaG: prostowanieKrotkaG, odchylenieG: prostowanieOdchylenieG, drogaMaks: prostowanieDrogaMaks,
    katPrzyciaganiaStopnie: prostowanieKatStopnie, krok: prostowanieKrokPt)
}
