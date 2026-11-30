// U13 (ZM-34, ADR-0041, P-1189): skala wzoru PDF przy otwarciu. Bez zapamiętanego powiększenia strona wypełnia szerokość obszaru wzoru (bounds widoku PDF po układzie,
// więc kolumna licznika, okno kompaktowe i obrót są już uwzględnione); gdy szerokość i tak ogranicza (iPhone pionowo, okno kompaktowe, strona pozioma), zostaje
// `autoScales` jak dziś. Zapamiętana krotność > 1,01 wygrywa i dalej liczy się od `scaleFactorForSizeToFit` (BR-PRJ-011 S2, zapisane wartości z 1.0.2 bez zmiany znaczenia).
// Domyślna szerokość nie jest powiększeniem użytkownika: `krotnoscDoZapisu` jej nie zgłasza. Foundation, bez PDFKit — `swift test` na macOS i Linuksie.
import Foundation

public enum SkalaWzoru {
  public struct Wejscie: Equatable, Sendable {
    public var obszarSzerokosc: Double     // PDFView.bounds.width po układzie (pt)
    public var marginesPoziomy: Double     // suma lewego i prawego marginesu strony w widoku (pageBreakMargins + safe area; [DO USTALENIA] test A)
    public var stronaSzerokosc: Double     // szerokość wyświetlanej strony po obrocie (bounds(for: displayBox), rotation 90/270 = wysokość)
    public var dopasowanieSystemu: Double  // PDFView.scaleFactorForSizeToFit
    public var zapamietana: Double?        // krotność z `ostatnie_miejsce.powiekszenie`; nil = brak
    public var minSkala: Double            // PDFView.minScaleFactor
    public var maxSkala: Double            // PDFView.maxScaleFactor
    public init(obszarSzerokosc: Double, marginesPoziomy: Double, stronaSzerokosc: Double, dopasowanieSystemu: Double, zapamietana: Double?, minSkala: Double, maxSkala: Double) {
      self.obszarSzerokosc = obszarSzerokosc; self.marginesPoziomy = marginesPoziomy; self.stronaSzerokosc = stronaSzerokosc
      self.dopasowanieSystemu = dopasowanieSystemu; self.zapamietana = zapamietana; self.minSkala = minSkala; self.maxSkala = maxSkala
    }
  }
  public enum Decyzja: Equatable, Sendable {
    case systemowa              // autoScales = true (jak dziś)
    case szerokosc(Double)      // autoScales = false, scaleFactor = wartość; domyślna, nie do zapisu
    case zapamietana(Double)    // autoScales = false, scaleFactor = wartość (dopasowanie × krotność)
  }
  /// Granica jak w `zastosujPowiekszenie` (1.0.2). Krotność ≤ 1,01 (≈ cała strona) = brak zapamiętanego (P-1190): 1.0.2 nie odróżnia gestu „cała strona” od zapisu 1,0 przy autoScales.
  public static let progZapamietanej = 1.01
  /// Tolerancja względna: szerokość w granicy 0,5% dopasowania systemu = to samo co dziś; skala w granicy 0,5% domyślnej szerokości = nie powiększenie użytkownika.
  public static let tolerancja = 0.005

  /// nil = przed układem (szerokości albo dopasowanie ≤ 0): poczekaj na następny `layoutSubviews`, jak dziś.
  public static func poczatkowa(_ w: Wejscie) -> Decyzja? {
    guard w.obszarSzerokosc > 0, w.stronaSzerokosc > 0, w.dopasowanieSystemu > 0 else { return nil }
    if let p = w.zapamietana, p > progZapamietanej { return .zapamietana(ogranicz(w.dopasowanieSystemu * p, w)) } // ≤ 1,01 = brak (P-1190)
    let s = ogranicz((w.obszarSzerokosc - w.marginesPoziomy) / w.stronaSzerokosc, w)
    return s > w.dopasowanieSystemu * (1 + tolerancja) ? .szerokosc(s) : .systemowa
  }

  /// Krotność do zapisania po zmianie skali (szczypanie) albo nil, gdy skala to domyślna szerokość (układ, obrót) — wtedy nic nie trafia do `ostatnie_miejsce`.
  public static func krotnoscDoZapisu(skala: Double, dopasowanieSystemu: Double, domyslnaSzerokosc: Double?) -> Double? {
    guard skala > 0, dopasowanieSystemu > 0 else { return nil }
    if let d = domyslnaSzerokosc, d > 0, abs(skala / d - 1) <= tolerancja { return nil }
    return skala / dopasowanieSystemu
  }

  private static func ogranicz(_ s: Double, _ w: Wejscie) -> Double { min(max(s, w.minSkala), w.maxSkala) }
}
