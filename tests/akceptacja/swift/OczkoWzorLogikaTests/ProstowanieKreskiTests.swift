// PU-Z17 (katalog: „Oczekujące 1.0.3”). ZM-33 (U12, ADR-0040, P-1188, P-1191; reguła 04 P-1194): kreska zakreślacza po zakończeniu → odcinek, gdy prawie prosta.
// Wyrocznia: wektory U12-W1…W8 (projekt 04, `docs/design/1-0-3.md` § U12) i granice U12-B1…B11 (rola 05) z `wektory-u12.json`, nie kod; U12-W9 (Pen) rozstrzyga adapter.
// Przed kodem: test leży poza pakietem (P-1203) — 08-B przenosi go do `modules/oczko-wzor/Pakiet/Tests/OczkoWzorLogikaTests/` razem z `ProstowanieKreski.swift`
// (prototyp 05: `docs/architektura/eksperymenty/1-0-3/prostowanie/Sources/Prostowanie/`) w `Sources/OczkoWzorLogika/`. Sygnatura z ADR-0040: `ProstowanieKreski.prostuj(_:g:_:)`.
import Foundation
import XCTest
@testable import OczkoWzorLogika

private struct PlikU12: Decodable {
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

/// Generatory śladów z pliku wektorów: `fala:x0,y0,x1,y1,amplituda,n`, `fala_pion:` (wzdłuż y), `kat:x0,y0,dx,stopnie` (11 punktów).
private func punkty(_ p: PlikU12.Punkty) -> [ProstowanieKreski.Punkt] {
  switch p {
  case .lista(let l): return l.map { ProstowanieKreski.Punkt(x: $0[0], y: $0[1]) }
  case .generator(let g):
    let czesci = g.split(separator: ":"), rodzaj = czesci[0], a = czesci[1].split(separator: ",").map { Double($0)! }
    switch rodzaj {
    case "fala":
      let n = Int(a[5]); return (0..<n).map { i in let t = Double(i) / Double(n - 1); return .init(x: a[0] + (a[2] - a[0]) * t, y: a[1] + (a[3] - a[1]) * t + a[4] * sin(t * 6 * .pi)) }
    case "fala_pion":
      let n = Int(a[5]); return (0..<n).map { i in let t = Double(i) / Double(n - 1); return .init(x: a[0] + (a[2] - a[0]) * t + a[4] * sin(t * 6 * .pi), y: a[1] + (a[3] - a[1]) * t) }
    default:
      let r = a[3] * .pi / 180; return (0...10).map { i in let t = Double(i) / 10; return .init(x: a[0] + a[2] * t, y: a[1] + a[2] * tan(r) * t) }
    }
  }
}

final class ProstowanieKreskiTests: XCTestCase {
  private func wczytaj() throws -> PlikU12 { try JSONDecoder().decode(PlikU12.self, from: Data(contentsOf: WektoryRepo.u12)) }

  /// ZM-33 U12-W1…W8, U12-B1…B11: kierunek, końce (±0,01 pt), potrójne końce B-spline, współliniowość, parametr t 0…1, odstęp ≤ krok.
  func testWektoryU12() throws {
    let plik = try wczytaj(), pp = plik.parametry
    let par = ProstowanieKreski.Parametry(krotkaG: pp.krotkaG, odchylenieG: pp.odchylenieG, drogaMaks: pp.drogaMaks, katPrzyciaganiaStopnie: pp.katPrzyciagania, krok: pp.krok)
    XCTAssertEqual(par, .domyslne, "parametry wektorów = domyślne (reguła 04 P-1194)")
    XCTAssertEqual(plik.wektory.map(\.id), ["U12-W1", "U12-W2", "U12-W3", "U12-W4", "U12-W5", "U12-W6", "U12-W7", "U12-W8a", "U12-W8b",
      "U12-B1", "U12-B2", "U12-B3", "U12-B4", "U12-B5", "U12-B6", "U12-B7", "U12-B8", "U12-B9", "U12-B10", "U12-B11"])
    var zgodne = 0
    for w in plik.wektory {
      let wynik = ProstowanieKreski.prostuj(punkty(w.punkty), g: pp.g, par)
      switch (wynik, w.oczekiwane.wynik) {
      case (.bezZmian(let powod), "bezZmian"):
        XCTAssertEqual(powod.rawValue, w.oczekiwane.powod, w.id); zgodne += 1
      case (.odcinek(let kierunek, let k), "odcinek"):
        XCTAssertEqual(kierunek.rawValue, w.oczekiwane.kierunek, w.id)
        guard let a = k.first, let b = k.last, k.count >= 6 else { XCTFail("\(w.id): za mało punktów kontrolnych \(k.count)"); continue }
        if let s = w.oczekiwane.start { XCTAssertEqual(a.x, s[0], accuracy: 0.01, w.id); XCTAssertEqual(a.y, s[1], accuracy: 0.01, w.id) }
        if let e = w.oczekiwane.koniec { XCTAssertEqual(b.x, e[0], accuracy: 0.01, w.id); XCTAssertEqual(b.y, e[1], accuracy: 0.01, w.id) }
        XCTAssertEqual(k[0], k[1], w.id); XCTAssertEqual(k[1], k[2], w.id)
        XCTAssertEqual(k[k.count - 1], k[k.count - 2], w.id); XCTAssertEqual(k[k.count - 2], k[k.count - 3], w.id)
        let dx = b.x - a.x, dy = b.y - a.y, d = (dx * dx + dy * dy).squareRoot()
        for p in k { XCTAssertLessThan(abs((p.x - a.x) * dy - (p.y - a.y) * dx) / d, 1e-9, w.id) }
        XCTAssertEqual(a.t, 0, w.id); XCTAssertEqual(b.t, 1, w.id)
        for (p, q) in zip(k, k.dropFirst()) { XCTAssertLessThanOrEqual(p.t, q.t, w.id); XCTAssertLessThanOrEqual(((q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y)).squareRoot(), par.krok + 1e-9, w.id) }
        zgodne += 1
      default:
        XCTFail("\(w.id): \(wynik) ≠ \(w.oczekiwane.wynik)")
      }
    }
    XCTAssertEqual(zgodne, 20, "wykonano 20 z 20 wektorów U12")
  }

  /// ZM-33 / PU-008: jedna kreska na wejściu → jedna kreska (odcinek) albo `bezZmian`; nigdy podział ani usunięcie (liczba zakreśleń bez zmian).
  func testJednaKreskaNaWejsciuJednaNaWyjsciu() {
    let wynik = ProstowanieKreski.prostuj([.init(x: 0, y: 0), .init(x: 100, y: 3)], g: 18, .domyslne)
    guard case .odcinek(.poziomo, let k) = wynik else { return XCTFail("\(wynik)") }
    XCTAssertFalse(k.isEmpty)
  }

  /// ZM-33: idempotencja — wyprostowana kreska prostowana drugi raz daje ten sam odcinek (ponowne zdarzenie płótna nie przesuwa pasa).
  func testIdempotencja() {
    guard case .odcinek(_, let k1) = ProstowanieKreski.prostuj((0...20).map { .init(x: Double($0) * 10, y: 100 + Double($0 % 3)) }, g: 18, .domyslne),
          case .odcinek(_, let k2) = ProstowanieKreski.prostuj(k1.map { .init(x: $0.x, y: $0.y) }, g: 18, .domyslne) else { return XCTFail("brak odcinka") }
    XCTAssertEqual(k1.first!.x, k2.first!.x, accuracy: 1e-9); XCTAssertEqual(k1.first!.y, k2.first!.y, accuracy: 1e-9)
    XCTAssertEqual(k1.last!.x, k2.last!.x, accuracy: 1e-9); XCTAssertEqual(k1.last!.y, k2.last!.y, accuracy: 1e-9)
  }
}
