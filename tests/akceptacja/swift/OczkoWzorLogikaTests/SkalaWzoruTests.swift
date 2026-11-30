// PU-Z18 (katalog: „Oczekujące 1.0.3”). ZM-34 (U13, ADR-0041, P-1189, P-1190; reguła 04 P-1195): skala wzoru PDF przy otwarciu i zgłoszenie powiększenia do zapisu.
// Wyrocznia: wektory SK-01…SK-12 (wymiary z tabeli pomiaru 04, `docs/design/1-0-3.md` § U13) i ZG-01…ZG-05 z `wektory-u13.json` (rola 05), nie kod.
// Przed kodem poza pakietem (P-1203); 08-B przenosi do `Tests/OczkoWzorLogikaTests/` razem z `SkalaWzoru.swift` (prototyp 05) w `Sources/OczkoWzorLogika/`.
// BR-PRJ-011 S2 bez zmian: zapamiętana krotność > 1,01 wygrywa (SK-06, SK-12); ≤ 1,01 = brak (SK-07, SK-11).
import Foundation
import XCTest
@testable import OczkoWzorLogika

private struct PlikU13: Decodable {
  struct Ocz: Decodable { let tryb: String; let skala: Double? }
  struct Sk: Decodable { let id: String; let obszar: Double; let margines: Double; let strona: Double; let dopasowanie: Double; let zapamietana: Double?; let min: Double; let max: Double; let oczekiwane: Ocz }
  struct Zg: Decodable { let id: String; let skala: Double; let dopasowanie: Double; let domyslnaSzerokosc: Double?; let oczekiwane: Double? }
  let skala: [Sk]
  let zgloszenie: [Zg]
}

final class SkalaWzoruTests: XCTestCase {
  private func wczytaj() throws -> PlikU13 { try JSONDecoder().decode(PlikU13.self, from: Data(contentsOf: WektoryRepo.u13)) }

  /// ZM-34 SK-01…SK-12: tryb (czekaj / systemowa / szerokosc / zapamietana) i skala ±0,001.
  func testSkalaPrzyOtwarciu() throws {
    let p = try wczytaj()
    XCTAssertEqual(p.skala.map(\.id), (1...12).map { String(format: "SK-%02d", $0) })
    var zgodne = 0
    for w in p.skala {
      let d = SkalaWzoru.poczatkowa(.init(obszarSzerokosc: w.obszar, marginesPoziomy: w.margines, stronaSzerokosc: w.strona, dopasowanieSystemu: w.dopasowanie, zapamietana: w.zapamietana, minSkala: w.min, maxSkala: w.max))
      switch (d, w.oczekiwane.tryb) {
      case (nil, "czekaj"), (.systemowa?, "systemowa"): zgodne += 1
      case (.szerokosc(let s)?, "szerokosc"), (.zapamietana(let s)?, "zapamietana"): XCTAssertEqual(s, try XCTUnwrap(w.oczekiwane.skala), accuracy: 0.001, w.id); zgodne += 1
      default: XCTFail("\(w.id): \(String(describing: d)) ≠ \(w.oczekiwane.tryb)")
      }
    }
    XCTAssertEqual(zgodne, 12, "wykonano 12 z 12 wektorów SK")
  }

  /// ZM-34 ZG-01…ZG-05: domyślna szerokość (układ, obrót, drgnięcie ≤ 0,5%) nie jest powiększeniem do zapisu; szczypanie — krotność względem dopasowania systemu.
  func testZgloszeniePowiekszenia() throws {
    let p = try wczytaj()
    XCTAssertEqual(p.zgloszenie.map(\.id), (1...5).map { "ZG-0\($0)" })
    for w in p.zgloszenie {
      let k = SkalaWzoru.krotnoscDoZapisu(skala: w.skala, dopasowanieSystemu: w.dopasowanie, domyslnaSzerokosc: w.domyslnaSzerokosc)
      if let o = w.oczekiwane { XCTAssertEqual(try XCTUnwrap(k, w.id), o, accuracy: 0.001, w.id) } else { XCTAssertNil(k, w.id) }
    }
  }

  /// ZM-34 reguła 5 (04): dopóki osoba nie powiększy, skala idzie za szerokością — obrót iPada (SK-01 → SK-02) zmienia skalę domyślną, a jej zgłoszenie po obrocie nie zapisuje powiększenia.
  func testObrotBezGestuNieZapisuje() throws {
    let poziomo = SkalaWzoru.poczatkowa(.init(obszarSzerokosc: 914, marginesPoziomy: 24, stronaSzerokosc: 595, dopasowanieSystemu: 0.8646, zapamietana: nil, minSkala: 0.25, maxSkala: 5))
    let pionowo = SkalaWzoru.poczatkowa(.init(obszarSzerokosc: 834, marginesPoziomy: 24, stronaSzerokosc: 595, dopasowanieSystemu: 1.1865, zapamietana: nil, minSkala: 0.25, maxSkala: 5))
    guard case .szerokosc(let a)? = poziomo, case .szerokosc(let b)? = pionowo else { return XCTFail("\(String(describing: poziomo)), \(String(describing: pionowo))") }
    XCTAssertNotEqual(a, b, accuracy: 0.01)
    XCTAssertNil(SkalaWzoru.krotnoscDoZapisu(skala: b, dopasowanieSystemu: 1.1865, domyslnaSzerokosc: b))
  }
}
