// Testy z wektorów `wektory-u12.json` (ADR-0040): kierunek, końce, współliniowość punktów kontrolnych, potrójne końce B-spline, parametr t rosnący 0…1.
import Foundation
import XCTest
@testable import Prostowanie

private struct Plik: Decodable {
  struct Par: Decodable { let g: Double; let krotkaG: Double; let odchylenieG: Double; let drogaMaks: Double; let katPrzyciagania: Double; let krok: Double }
  struct Ocz: Decodable { let wynik: String; let kierunek: String?; let start: [Double]?; let koniec: [Double]?; let powod: String? }
  struct Wek: Decodable { let id: String; let punkty: Punkty; let oczekiwane: Ocz }
  enum Punkty: Decodable {
    case lista([[Double]]), generator(String)
    init(from d: Decoder) throws {
      let c = try d.singleValueContainer()
      if let s = try? c.decode(String.self) { self = .generator(s) } else { self = .lista(try c.decode([[Double]].self)) }
    }
  }
  let parametry: Par
  let wektory: [Wek]
}

/// Generatory śladów: `fala:x0,y0,x1,y1,amplituda,n` (sinus wzdłuż osi x), `fala_pion:` (wzdłuż y), `kat:x0,y0,dx,stopnie` (prosta pod kątem, 11 punktów).
private func punkty(_ p: Plik.Punkty) -> [ProstowanieKreski.Punkt] {
  switch p {
  case .lista(let l): return l.map { ProstowanieKreski.Punkt(x: $0[0], y: $0[1]) }
  case .generator(let g):
    let czesci = g.split(separator: ":"), rodzaj = czesci[0], a = czesci[1].split(separator: ",").map { Double($0)! }
    switch rodzaj {
    case "fala":
      let n = Int(a[5]); return (0..<n).map { i in let t = Double(i) / Double(n - 1); return .init(x: a[0] + (a[2] - a[0]) * t, y: a[1] + (a[3] - a[1]) * t + a[4] * sin(t * 6 * .pi)) }
    case "fala_pion":
      let n = Int(a[5]); return (0..<n).map { i in let t = Double(i) / Double(n - 1); return .init(x: a[0] + (a[2] - a[0]) * t + a[4] * sin(t * 6 * .pi), y: a[1] + (a[3] - a[1]) * t) }
    default: // kat
      let r = a[3] * .pi / 180; return (0...10).map { i in let t = Double(i) / 10; return .init(x: a[0] + a[2] * t, y: a[1] + a[2] * tan(r) * t) }
    }
  }
}

final class ProstowanieTests: XCTestCase {
  private func wczytaj() throws -> Plik {
    let url = try XCTUnwrap(Bundle.module.url(forResource: "wektory-u12", withExtension: "json"))
    return try JSONDecoder().decode(Plik.self, from: Data(contentsOf: url))
  }

  func testWektory() throws {
    let plik = try wczytaj()
    let pp = plik.parametry
    let par = ProstowanieKreski.Parametry(krotkaG: pp.krotkaG, odchylenieG: pp.odchylenieG, drogaMaks: pp.drogaMaks, katPrzyciaganiaStopnie: pp.katPrzyciagania, krok: pp.krok)
    XCTAssertEqual(par, .domyslne, "parametry wektorów = domyślne (reguła 04)")
    XCTAssertEqual(plik.wektory.count, 20)
    for w in plik.wektory {
      let wynik = ProstowanieKreski.prostuj(punkty(w.punkty), g: pp.g, par)
      switch (wynik, w.oczekiwane.wynik) {
      case (.bezZmian(let powod), "bezZmian"):
        XCTAssertEqual(powod.rawValue, w.oczekiwane.powod, w.id)
      case (.odcinek(let kierunek, let k), "odcinek"):
        XCTAssertEqual(kierunek.rawValue, w.oczekiwane.kierunek, w.id)
        if let s = w.oczekiwane.start { XCTAssertEqual(k.first!.x, s[0], accuracy: 0.01, w.id); XCTAssertEqual(k.first!.y, s[1], accuracy: 0.01, w.id) }
        if let e = w.oczekiwane.koniec { XCTAssertEqual(k.last!.x, e[0], accuracy: 0.01, w.id); XCTAssertEqual(k.last!.y, e[1], accuracy: 0.01, w.id) }
        // Potrójne końce: jednolity sześcienny B-spline przechodzi przez punkt powtórzony 3 razy.
        XCTAssertGreaterThanOrEqual(k.count, 6, w.id)
        XCTAssertEqual(k[0], k[1], w.id); XCTAssertEqual(k[1], k[2], w.id)
        XCTAssertEqual(k[k.count - 1], k[k.count - 2], w.id); XCTAssertEqual(k[k.count - 2], k[k.count - 3], w.id)
        // Współliniowość: odległość każdego punktu od prostej start–koniec < 1e-9.
        let a = k.first!, b = k.last!, dx = b.x - a.x, dy = b.y - a.y, d = (dx * dx + dy * dy).squareRoot()
        for p in k { XCTAssertLessThan(abs((p.x - a.x) * dy - (p.y - a.y) * dx) / d, 1e-9, w.id) }
        // Parametr t (do czasu punktów) niemalejący od 0 do 1; odstęp kolejnych różnych punktów ≤ krok.
        XCTAssertEqual(k.first!.t, 0, w.id); XCTAssertEqual(k.last!.t, 1, w.id)
        for (p, q) in zip(k, k.dropFirst()) { XCTAssertLessThanOrEqual(p.t, q.t, w.id); XCTAssertLessThanOrEqual(((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y)).squareRoot(), par.krok + 1e-9, w.id) }
      default:
        XCTFail("\(w.id): \(wynik) ≠ \(w.oczekiwane.wynik)")
      }
    }
  }

  /// Liczba zakreśleń (PU-008): funkcja zwraca dokładnie jedną kreskę albo `bezZmian` — nigdy nie dzieli ani nie usuwa kreski.
  func testJednaKreskaNaWejsciuJednaNaWyjsciu() {
    let wynik = ProstowanieKreski.prostuj([.init(x: 0, y: 0), .init(x: 100, y: 3)], g: 18, .domyslne)
    guard case .odcinek(_, let k) = wynik else { return XCTFail("\(wynik)") }
    XCTAssertFalse(k.isEmpty)
  }

  /// Idempotencja: wyprostowana kreska prostowana drugi raz daje ten sam odcinek (ponowne zdarzenie płótna nie przesuwa pasa).
  func testIdempotencja() {
    guard case .odcinek(_, let k1) = ProstowanieKreski.prostuj((0...20).map { .init(x: Double($0) * 10, y: 100 + Double($0 % 3)) }, g: 18, .domyslne),
          case .odcinek(_, let k2) = ProstowanieKreski.prostuj(k1.map { .init(x: $0.x, y: $0.y) }, g: 18, .domyslne) else { return XCTFail("brak odcinka") }
    XCTAssertEqual(k1.first!.x, k2.first!.x, accuracy: 1e-9); XCTAssertEqual(k1.first!.y, k2.first!.y, accuracy: 1e-9)
    XCTAssertEqual(k1.last!.x, k2.last!.x, accuracy: 1e-9); XCTAssertEqual(k1.last!.y, k2.last!.y, accuracy: 1e-9)
  }
}
