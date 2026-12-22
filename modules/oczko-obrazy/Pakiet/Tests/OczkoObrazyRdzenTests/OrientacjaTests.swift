// Przekształcenie 8 orientacji EXIF bez Core Graphics (działa też na Linuksie): każdy piksel surowy trafia w inne miejsce wyniku i dokładnie tam,
// gdzie każe EXIF. Wyrocznia: opis znacznika 274 w TIFF 6.0 (położenie wiersza 0 i kolumny 0), zapisany niżej niezależnie od kodu.
import XCTest
@testable import OczkoObrazyRdzen

final class OrientacjaTests: XCTestCase {
  /// Pozycja na ekranie (kolumna, wiersz od góry) piksela surowego (x, y) z obrazu w × h.
  private func oczekiwana(_ exif: Int, _ x: Int, _ y: Int, _ w: Int, _ h: Int) -> [Int] {
    switch exif {
    case 2: return [w - 1 - x, y]
    case 3: return [w - 1 - x, h - 1 - y]
    case 4: return [x, h - 1 - y]
    case 5: return [y, x]
    case 6: return [h - 1 - y, x]
    case 7: return [h - 1 - y, w - 1 - x]
    case 8: return [y, w - 1 - x]
    default: return [x, y]
    }
  }

  func testKazdyPikselWeWszystkichOrientacjach() {
    let w = 5, h = 3
    var wykonano = 0
    for exif in 1...8 {
      let o = Orientacja(exif: exif, szerokosc: w, wysokosc: h)
      XCTAssertEqual([o.szerokosc, o.wysokosc], exif >= 5 ? [h, w] : [w, h], "orientacja \(exif)")
      for x in 0..<w {
        for y in 0..<h {
          let u = Double(x) + 0.5, v = Double(h - y) - 0.5 // środek piksela, y w górę jak w Core Graphics
          let ekranX = o.a * u + o.c * v + o.tx, ekranY = Double(o.wysokosc) - (o.b * u + o.d * v + o.ty)
          XCTAssertEqual([Int(ekranX.rounded(.down)), Int(ekranY.rounded(.down))], oczekiwana(exif, x, y, w, h), "orientacja \(exif), piksel \(x),\(y)")
          wykonano += 1
        }
      }
    }
    print("wykonano \(wykonano) z \(8 * w * h)")
    XCTAssertEqual(wykonano, 120)
  }

  func testWartoscSpozaZakresuNieObraca() {
    for exif in [0, 9, -1, 255] { XCTAssertEqual(Orientacja(exif: exif, szerokosc: 5, wysokosc: 3), Orientacja(exif: 1, szerokosc: 5, wysokosc: 3)) }
  }
}
