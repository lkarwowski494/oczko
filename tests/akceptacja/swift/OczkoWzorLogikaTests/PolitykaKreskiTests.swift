// PU-Z17 (katalog: „Oczekujące 1.0.3”). ZM-33 (U12, ADR-0040 kontrakt płótna, P-1188): decyzja delegata płótna jako czysta funkcja
// `PolitykaKreski.akcja(liczbaDanych:liczbaPlotna:nowaZakreslacza:czekaNaPodmiane:)` → prostujIDopisz | dopisz | echo | zmiana | rozjazd.
// Wyrocznia: wektory KR-01…KR-08 (`docs/architektura/wektory-1-0-3.json`, rola 05), nie kod. Nazwa przypadku porównywana tekstem (`String(describing:)`),
// więc 08 może dać enum z `rawValue` albo bez. Przed kodem poza pakietem (P-1203); 08-B przenosi do `Tests/OczkoWzorLogikaTests/`.
import Foundation
import XCTest
@testable import OczkoWzorLogika

private struct PlikKR: Decodable {
  struct Wek: Decodable { let id: String; let liczbaDanych: Int; let liczbaPlotna: Int; let nowaZakreslacza: Bool; let czekaNaPodmiane: Bool; let oczekiwane: String }
  let KR: [Wek]
}

final class PolitykaKreskiTests: XCTestCase {
  /// ZM-33 KR-01…KR-08 (PU-008 bez zmiany: echo nie dopisuje historii, gumka i cofnięcie to „zmiana” jak dziś, rozjazd ZA1 bez zmian).
  func testWektoryKR() throws {
    let plik = try JSONDecoder().decode(PlikKR.self, from: Data(contentsOf: WektoryRepo.w103))
    XCTAssertEqual(plik.KR.map(\.id), (1...8).map { "KR-0\($0)" })
    for w in plik.KR {
      let a = PolitykaKreski.akcja(liczbaDanych: w.liczbaDanych, liczbaPlotna: w.liczbaPlotna, nowaZakreslacza: w.nowaZakreslacza, czekaNaPodmiane: w.czekaNaPodmiane)
      XCTAssertEqual(String(describing: a), w.oczekiwane, w.id)
    }
  }
}
