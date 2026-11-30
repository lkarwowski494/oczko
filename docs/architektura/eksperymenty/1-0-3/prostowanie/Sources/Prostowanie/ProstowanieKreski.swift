// U12 (ZM-33, ADR-0040, P-1188): kreska zakreślacza po zakończeniu → odcinek. Czysta geometria (Foundation, bez PencilKit): wejście = punkty ścieżki kreski
// w układzie płótna (`PKStroke.path` po `transform`), wyjście = punkty kontrolne jednolitego sześciennego B-spline (`PKStrokePath(controlPoints:creationDate:)`)
// leżące na jednej prostej, z końcami powtórzonymi 3 razy (krzywa przechodzi przez początek i koniec) i parametrem `t` 0…1 do interpolacji czasu punktów.
// Atrybuty punktu (size, opacity, force, azimuth, altitude) i atrament bierze adapter z oryginalnej kreski. Pen: adapter nie woła tej funkcji.
// Reguły domyślne [OCENA; reguła 04]: przyciąganie do poziomu/pionu do 10°, stuknięcie < 9 pt (pół szerokości zakreślacza 18 pt) bez zmian, kreska zawrócona bez zmian.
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
    public var katPrzyciaganiaStopnie: Double // 0 = bez przyciągania (zawsze odcinek początek–koniec)
    public var minDlugosc: Double             // zasięg kreski od początku poniżej progu = stuknięcie, bez zmian
    public var krok: Double                   // największy odstęp kolejnych punktów kontrolnych
    public var progZawrocenia: Double         // cięciwa < próg × zasięg = kreska zawrócona, bez zmian
    public init(katPrzyciaganiaStopnie: Double, minDlugosc: Double, krok: Double, progZawrocenia: Double) {
      self.katPrzyciaganiaStopnie = katPrzyciaganiaStopnie; self.minDlugosc = minDlugosc; self.krok = krok; self.progZawrocenia = progZawrocenia
    }
    /// [OCENA] do zatwierdzenia przez 04 (P-1184: kąt przyciągania i bardzo krótka kreska — reguła 04); 08 przenosi wartości do `StaleWzoru`.
    public static let domyslne = Parametry(katPrzyciaganiaStopnie: 10, minDlugosc: 9, krok: 10, progZawrocenia: 0.5)
  }
  public enum Kierunek: String, Equatable, Sendable { case poziomo, pionowo, ukos }
  public enum Powod: String, Equatable, Sendable { case zaMaloPunktow, stukniecie, zawrocona }
  public enum Wynik: Equatable, Sendable {
    case bezZmian(Powod)
    case odcinek(Kierunek, [PunktKontrolny])
  }

  public static func prostuj(_ p: [Punkt], _ par: Parametry) -> Wynik {
    guard let a0 = p.first, let b0 = p.last, p.count >= 2 else { return .bezZmian(.zaMaloPunktow) }
    let zasieg = p.map { odl(a0, $0) }.max() ?? 0
    if zasieg < par.minDlugosc { return .bezZmian(.stukniecie) }
    if odl(a0, b0) < par.progZawrocenia * zasieg { return .bezZmian(.zawrocona) }
    let kat = abs(atan2(b0.y - a0.y, b0.x - a0.x) * 180 / .pi) // 0…180
    let eps = 1e-9
    var a = a0, b = b0, kierunek = Kierunek.ukos
    if min(kat, 180 - kat) <= par.katPrzyciaganiaStopnie + eps {
      let y = mediana(p.map(\.y)); a.y = y; b.y = y; kierunek = .poziomo
    } else if abs(90 - kat) <= par.katPrzyciaganiaStopnie + eps {
      let x = mediana(p.map(\.x)); a.x = x; b.x = x; kierunek = .pionowo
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
  private static func mediana(_ v: [Double]) -> Double {
    let s = v.sorted(), m = s.count / 2
    return s.count % 2 == 1 ? s[m] : (s[m - 1] + s[m]) / 2
  }
}
