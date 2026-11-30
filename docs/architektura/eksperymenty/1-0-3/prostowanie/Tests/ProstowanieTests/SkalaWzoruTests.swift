// Testy z wektorów `wektory-u13.json` (ADR-0041): decyzja skali przy otwarciu i to, czy zmiana skali jest powiększeniem do zapamiętania.
import Foundation
import XCTest
@testable import Prostowanie

private struct PlikU13: Decodable {
  struct Ocz: Decodable { let tryb: String; let skala: Double? }
  struct Sk: Decodable { let id: String; let obszar: Double; let margines: Double; let strona: Double; let dopasowanie: Double; let zapamietana: Double?; let min: Double; let max: Double; let oczekiwane: Ocz }
  struct Zg: Decodable { let id: String; let skala: Double; let dopasowanie: Double; let domyslnaSzerokosc: Double?; let oczekiwane: Double? }
  let skala: [Sk]
  let zgloszenie: [Zg]
}

final class SkalaWzoruTests: XCTestCase {
  private func wczytaj() throws -> PlikU13 {
    let url = try XCTUnwrap(Bundle.module.url(forResource: "wektory-u13", withExtension: "json"))
    return try JSONDecoder().decode(PlikU13.self, from: Data(contentsOf: url))
  }
  func testSkalaPrzyOtwarciu() throws {
    let p = try wczytaj()
    XCTAssertEqual(p.skala.count, 12)
    for w in p.skala {
      let d = SkalaWzoru.poczatkowa(.init(obszarSzerokosc: w.obszar, marginesPoziomy: w.margines, stronaSzerokosc: w.strona, dopasowanieSystemu: w.dopasowanie, zapamietana: w.zapamietana, minSkala: w.min, maxSkala: w.max))
      switch (d, w.oczekiwane.tryb) {
      case (nil, "czekaj"), (.systemowa?, "systemowa"): break
      case (.szerokosc(let s)?, "szerokosc"), (.zapamietana(let s)?, "zapamietana"): XCTAssertEqual(s, try XCTUnwrap(w.oczekiwane.skala), accuracy: 0.001, w.id)
      default: XCTFail("\(w.id): \(String(describing: d)) ≠ \(w.oczekiwane.tryb)")
      }
    }
  }
  func testZgloszeniePowiekszenia() throws {
    let p = try wczytaj()
    XCTAssertEqual(p.zgloszenie.count, 5)
    for w in p.zgloszenie {
      let k = SkalaWzoru.krotnoscDoZapisu(skala: w.skala, dopasowanieSystemu: w.dopasowanie, domyslnaSzerokosc: w.domyslnaSzerokosc)
      if let o = w.oczekiwane { XCTAssertEqual(try XCTUnwrap(k, w.id), o, accuracy: 0.001, w.id) } else { XCTAssertNil(k, w.id) }
    }
  }
}
