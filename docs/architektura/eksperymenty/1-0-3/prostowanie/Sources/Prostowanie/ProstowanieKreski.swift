// U12 (ZM-33, ADR-0040, P-1188; reguła 04: P-1194, docs/design/1-0-3.md § U12): kreska zakreślacza po zakończeniu → odcinek, gdy jest prawie prosta.
// Czysta geometria (Foundation, bez PencilKit): wejście = punkty ścieżki kreski w układzie płótna (`PKStroke.path` po `transform`) i g = grubość pasa
// w tej samej przestrzeni (mediana `PKStrokePoint.size.width`); wyjście = punkty kontrolne jednolitego sześciennego B-spline
// (`PKStrokePath(controlPoints:creationDate:)`) na jednej prostej, z końcami powtórzonymi 3 razy i parametrem `t` 0…1 do interpolacji czasu.
// Reguła 04: krótka (cięciwa < 2 g) i nieprosta (punkt > 1 g od odcinka albo droga > 1,3 × cięciwa) → bez zmian; przyciąganie ≤ 10° (włącznie)
// do poziomu/pionu na średniej y/x punktów. Atrybuty punktów i atrament bierze adapter z oryginału. Pen: adapter nie woła tej funkcji.
import Foundation

public enum ProstowanieKreski {
  public struct Punkt: Equatable, Sendable {
    public var x: Double
    public var y: Double
    public init(x: Double, y: Double) { self.x = x; self.y = y }
  }
  /// Punkt kontrolny odcinka; `t` = udział długości od początku (0…1) — adapter liczy z niego `timeOffset`.
  public struct PunktKontrolny: Equatable, Sendable {
    public var x: Double
    public var y: Double
    public var t: Double
  }
  public struct Parametry: Equatable, Sendable {
    public var krotkaG: Double                // cięciwa < krotkaG × g = krótka (stuknięcie, kółko)
    public var odchylenieG: Double            // każdy punkt ≤ odchylenieG × g od odcinka początek–koniec
    public var drogaMaks: Double              // długość drogi ≤ drogaMaks × cięciwa (bez zawracania)
    public var katPrzyciaganiaStopnie: Double // przyciąganie do poziomu/pionu, granica włącznie
    public var krok: Double                   // największy odstęp kolejnych punktów kontrolnych (pt)
    public init(krotkaG: Double, odchylenieG: Double, drogaMaks: Double, katPrzyciaganiaStopnie: Double, krok: Double) {
      self.krotkaG = krotkaG; self.odchylenieG = odchylenieG; self.drogaMaks = drogaMaks; self.katPrzyciaganiaStopnie = katPrzyciaganiaStopnie; self.krok = krok
    }
    /// Reguła 04 (P-1194) [OCENA, kalibracja w teście F]; 08 przenosi wartości do `StaleWzoru`.
    public static let domyslne = Parametry(krotkaG: 2, odchylenieG: 1, drogaMaks: 1.3, katPrzyciaganiaStopnie: 10, krok: 10)
  }
  public enum Kierunek: String, Equatable, Sendable { case poziomo, pionowo, ukos }
  public enum Powod: String, Equatable, Sendable { case zaMaloPunktow, krotka, nieprosta }
  public enum Wynik: Equatable, Sendable {
    case bezZmian(Powod)
    case odcinek(Kierunek, [PunktKontrolny])
  }

  private static let eps = 1e-9

  public static func prostuj(_ p: [Punkt], g: Double, _ par: Parametry) -> Wynik {
    guard let a0 = p.first, let b0 = p.last, p.count >= 2, g > 0 else { return .bezZmian(.zaMaloPunktow) }
    let ciecwa = odl(a0, b0)
    if ciecwa < par.krotkaG * g - eps { return .bezZmian(.krotka) }
    if p.contains(where: { odlOdOdcinka($0, a0, b0) > par.odchylenieG * g + eps }) { return .bezZmian(.nieprosta) }
    let droga = zip(p, p.dropFirst()).reduce(0) { $0 + odl($1.0, $1.1) }
    if droga > par.drogaMaks * ciecwa + eps { return .bezZmian(.nieprosta) }
    let kat = abs(atan2(b0.y - a0.y, b0.x - a0.x) * 180 / .pi) // 0…180
    var a = a0, b = b0, kierunek = Kierunek.ukos
    if min(kat, 180 - kat) <= par.katPrzyciaganiaStopnie + eps {
      let y = p.map(\.y).reduce(0, +) / Double(p.count); a.y = y; b.y = y; kierunek = .poziomo
    } else if abs(90 - kat) <= par.katPrzyciaganiaStopnie + eps {
      let x = p.map(\.x).reduce(0, +) / Double(p.count); a.x = x; b.x = x; kierunek = .pionowo
    }
    let n = max(1, Int((odl(a, b) / par.krok).rounded(.up)))
    var k = (0...n).map { i -> PunktKontrolny in
      let t = Double(i) / Double(n)
      return PunktKontrolny(x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, t: t)
    }
    k.insert(contentsOf: [k[0], k[0]], at: 0)
    k.append(contentsOf: [k[k.count - 1], k[k.count - 1]])
    return .odcinek(kierunek, k)
  }

  private static func odl(_ a: Punkt, _ b: Punkt) -> Double { ((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)).squareRoot() }
  /// Odległość punktu od odcinka a–b (nie od prostej): rzut obcięty do [0, 1].
  private static func odlOdOdcinka(_ q: Punkt, _ a: Punkt, _ b: Punkt) -> Double {
    let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy
    guard d2 > 0 else { return odl(q, a) }
    let t = min(1, max(0, ((q.x - a.x) * dx + (q.y - a.y) * dy) / d2))
    return odl(q, Punkt(x: a.x + dx * t, y: a.y + dy * t))
  }
}
