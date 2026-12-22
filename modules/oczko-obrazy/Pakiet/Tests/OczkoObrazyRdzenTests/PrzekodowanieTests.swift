// Przekodowanie na prawdziwych plikach (IM8, ADR-0045; macOS). Pliki wejściowe: tworzone w teście przez ImageIO albo zapisane w zdjecia/
// (wygenerowane skryptem: cztery barwne ćwiartki, wymyślone metadane z napisem TAJNE-IM8, współrzędne GPS 0,0 — bez prawdziwych zdjęć i miejsc).
// HEIC jest gotowym plikiem, bo koder HEVC bywa niedostępny na maszynie wirtualnej CI; dekoder działa programowo.
#if canImport(ImageIO)
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
import XCTest
@testable import OczkoObrazyRdzen

final class PrzekodowanieTests: XCTestCase {
  private enum Barwa: String { case czerwona, zielona, niebieska, zolta }
  /// Surowe ćwiartki: lewa górna, prawa górna, lewa dolna, prawa dolna.
  private static let CWIARTKI: [Barwa] = [.czerwona, .zielona, .niebieska, .zolta]
  private static let RGB: [Barwa: [Int]] = [.czerwona: [200, 40, 40], .zielona: [40, 160, 60], .niebieska: [40, 70, 200], .zolta: [230, 200, 40]]
  /// Ćwiartki na ekranie dla orientacji 1–8 (zgodne z ImageOps.exif_transpose z biblioteki Pillow, sprawdzone osobno 2026-12-22).
  private static let NA_EKRANIE: [Int: [Barwa]] = [
    1: [.czerwona, .zielona, .niebieska, .zolta], 2: [.zielona, .czerwona, .zolta, .niebieska],
    3: [.zolta, .niebieska, .zielona, .czerwona], 4: [.niebieska, .zolta, .czerwona, .zielona],
    5: [.czerwona, .niebieska, .zielona, .zolta], 6: [.niebieska, .czerwona, .zolta, .zielona],
    7: [.zolta, .zielona, .niebieska, .czerwona], 8: [.zielona, .zolta, .czerwona, .niebieska],
  ]
  private static let ZDJECIA = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("zdjecia")
  private var katalog = URL(fileURLWithPath: "/")

  override func setUpWithError() throws {
    katalog = FileManager.default.temporaryDirectory.appendingPathComponent("oczko-obrazy-\(UUID().uuidString)")
    try FileManager.default.createDirectory(at: katalog, withIntermediateDirectories: true)
  }
  override func tearDownWithError() throws { try FileManager.default.removeItem(at: katalog) }

  // MARK: pomocnicze

  private func plotno(_ w: Int, _ h: Int, przestrzen: CFString = CGColorSpace.sRGB, bity: Int = 8, alfa: CGImageAlphaInfo = .noneSkipLast) throws -> CGContext {
    try XCTUnwrap(CGContext(data: nil, width: w, height: h, bitsPerComponent: bity, bytesPerRow: 0, space: try XCTUnwrap(CGColorSpace(name: przestrzen)),
                            bitmapInfo: alfa.rawValue | (bity == 16 ? CGBitmapInfo.byteOrder16Little.rawValue : 0)))
  }
  private func cwiartki(_ w: Int, _ h: Int, bity: Int = 8) throws -> CGImage {
    let k = try plotno(w, h, bity: bity)
    for (i, b) in Self.CWIARTKI.enumerated() {
      let c = try XCTUnwrap(Self.RGB[b]).map { CGFloat($0) / 255 }
      k.setFillColor(CGColor(srgbRed: c[0], green: c[1], blue: c[2], alpha: 1))
      k.fill(CGRect(x: i % 2 * w / 2, y: (1 - i / 2) * h / 2, width: w / 2, height: h / 2))
    }
    return try XCTUnwrap(k.makeImage())
  }
  private func zapisz(_ obraz: CGImage, _ nazwa: String, typ: UTType, orientacja: Int = 1) throws -> URL {
    let url = katalog.appendingPathComponent(nazwa)
    let d = try XCTUnwrap(CGImageDestinationCreateWithURL(url as CFURL, typ.identifier as CFString, 1, nil))
    CGImageDestinationAddImage(d, obraz, [kCGImagePropertyOrientation: orientacja, kCGImageDestinationLossyCompressionQuality: 1.0] as CFDictionary)
    XCTAssertTrue(CGImageDestinationFinalize(d), nazwa)
    return url
  }
  private func przekoduj(_ zrodlo: URL) throws -> URL {
    let cel = katalog.appendingPathComponent("wynik/\(UUID().uuidString).jpg")
    try Przekodowanie.doJpeg(zrodlo: zrodlo, cel: cel, jakosc: 0.9)
    return cel
  }
  private func obraz(_ url: URL) throws -> CGImage {
    let s = try XCTUnwrap(CGImageSourceCreateWithURL(url as CFURL, nil))
    XCTAssertEqual(CGImageSourceGetType(s) as String?, UTType.jpeg.identifier)
    return try XCTUnwrap(CGImageSourceCreateImageAtIndex(s, 0, nil))
  }
  /// Piksele RGBA w podanej przestrzeni, wiersz 0 = góra obrazu.
  private func piksele(_ o: CGImage, przestrzen: CFString = CGColorSpace.sRGB) throws -> (_ x: Int, _ y: Int) -> [Int] {
    let k = try plotno(o.width, o.height, przestrzen: przestrzen)
    k.draw(o, in: CGRect(x: 0, y: 0, width: o.width, height: o.height))
    let b = try XCTUnwrap(k.data).assumingMemoryBound(to: UInt8.self), wiersz = k.bytesPerRow
    return { x, y in withExtendedLifetime(k) { (0..<3).map { Int(b[y * wiersz + x * 4 + $0]) } } }
  }
  private func bliskie(_ a: [Int], _ b: [Int], tolerancja: Int = 14) -> Bool { zip(a, b).allSatisfy { abs($0 - $1) <= tolerancja } }
  private func sprawdzCwiartki(_ url: URL, orientacja: Int, _ w: Int, _ h: Int, _ opis: String) throws {
    let o = try obraz(url)
    XCTAssertEqual([o.width, o.height], orientacja >= 5 ? [h, w] : [w, h], "\(opis): wymiary")
    let p = try piksele(o)
    let punkty = [(1, 1), (3, 1), (1, 3), (3, 3)].map { (o.width * $0.0 / 4, o.height * $0.1 / 4) }
    for (i, b) in try XCTUnwrap(Self.NA_EKRANIE[orientacja]).enumerated() {
      let jest = p(punkty[i].0, punkty[i].1)
      XCTAssertTrue(bliskie(jest, try XCTUnwrap(Self.RGB[b])), "\(opis): ćwiartka \(i) = \(jest), oczekiwana \(b.rawValue)")
    }
  }
  private func sprawdzBrakMetadanych(_ url: URL, _ opis: String) throws {
    let bajty = try Data(contentsOf: url)
    for napis in ["TAJNE-IM8", "xmpmeta", "http://ns.adobe.com/xap"] { XCTAssertNil(bajty.range(of: Data(napis.utf8)), "\(opis): \(napis) w pliku") }
    let s = try XCTUnwrap(CGImageSourceCreateWithURL(url as CFURL, nil))
    let w = try XCTUnwrap(CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? [CFString: Any])
    XCTAssertNil(w[kCGImagePropertyGPSDictionary], "\(opis): GPS")
    let tiff = w[kCGImagePropertyTIFFDictionary] as? [CFString: Any]
    XCTAssertNil(tiff?[kCGImagePropertyTIFFMake], "\(opis): producent aparatu")
    XCTAssertEqual((w[kCGImagePropertyOrientation] as? NSNumber)?.intValue ?? 1, 1, "\(opis): orientacja wypalona w pikselach")
  }

  // MARK: testy

  func testOsiemOrientacjiJpeg() throws {
    let zrodlo = try cwiartki(192, 128)
    var wykonano = 0
    for o in 1...8 {
      let plik = try zapisz(zrodlo, "o\(o).jpg", typ: .jpeg, orientacja: o)
      let przed = try Data(contentsOf: plik)
      try sprawdzCwiartki(try przekoduj(plik), orientacja: o, 192, 128, "JPEG orientacja \(o)")
      XCTAssertEqual(try Data(contentsOf: plik), przed, "źródło bez zmian")
      wykonano += 1
    }
    print("wykonano \(wykonano) z 8")
  }

  func testHeicOrientacjaIBrakMetadanych() throws {
    for o in [1, 6] {
      let plik = Self.ZDJECIA.appendingPathComponent("metadane-orientacja-\(o).heic")
      XCTAssertNotNil(try Data(contentsOf: plik).range(of: Data("TAJNE-IM8".utf8)), "plik wejściowy ma metadane")
      let wynik = try przekoduj(plik)
      try sprawdzCwiartki(wynik, orientacja: o, 192, 128, "HEIC orientacja \(o)")
      try sprawdzBrakMetadanych(wynik, "HEIC orientacja \(o)")
    }
  }

  func testJpegZGpsExifXmpIKomentarzemWychodziBezMetadanych() throws {
    let plik = Self.ZDJECIA.appendingPathComponent("metadane-orientacja-6.jpg")
    let s = try XCTUnwrap(CGImageSourceCreateWithURL(plik as CFURL, nil))
    let w = try XCTUnwrap(CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? [CFString: Any])
    XCTAssertNotNil(w[kCGImagePropertyGPSDictionary], "plik wejściowy ma GPS — inaczej test niczego nie sprawdza")
    let wynik = try przekoduj(plik)
    try sprawdzCwiartki(wynik, orientacja: 6, 192, 128, "JPEG z metadanymi")
    try sprawdzBrakMetadanych(wynik, "JPEG z metadanymi (obrócony)")
    try sprawdzBrakMetadanych(try przekoduj(wynik), "JPEG drugi raz (bez obrotu, jak przy udostępnianiu)")
  }

  func testDuzeZdjecie48Mpx() throws {
    let w = 8064, h = 6048
    let plik = try zapisz(try cwiartki(w, h), "duze.jpg", typ: .jpeg, orientacja: 6)
    let start = Date()
    let wynik = try przekoduj(plik)
    print(String(format: "IM8 48 Mpx z obrotem: %.2f s", Date().timeIntervalSince(start)))
    try sprawdzCwiartki(wynik, orientacja: 6, w, h, "48 Mpx") // pełne wymiary: bez zmniejszania
  }

  func testUszkodzonyAlboBrakPlikuDajeBladBezPlikuWynikowego() throws {
    let tekst = katalog.appendingPathComponent("tekst.jpg"), pusty = katalog.appendingPathComponent("pusty.jpg")
    try Data("to nie jest zdjęcie".utf8).write(to: tekst)
    try Data().write(to: pusty)
    let cel = katalog.appendingPathComponent("wynik/blad.jpg")
    for plik in [tekst, pusty, katalog.appendingPathComponent("brak.jpg")] {
      XCTAssertThrowsError(try Przekodowanie.doJpeg(zrodlo: plik, cel: cel, jakosc: 0.9), plik.lastPathComponent) { XCTAssertEqual($0 as? BladPrzekodowania, .uszkodzony) }
      XCTAssertFalse(FileManager.default.fileExists(atPath: cel.path), plik.lastPathComponent)
    }
  }

  /// Ucięty JPEG: ImageIO może oddać część obrazu (jak UIImage w poprzedniej bibliotece) albo błąd. Nigdy plik ucięty ani w złych wymiarach.
  func testUcietyJpegDajeBladAlboPelnyPlik() throws {
    for o in [1, 6] {
      let caly = try Data(contentsOf: try zapisz(try cwiartki(1200, 800), "caly\(o).jpg", typ: .jpeg, orientacja: o))
      let plik = katalog.appendingPathComponent("uciety\(o).jpg"), cel = katalog.appendingPathComponent("wynik/uciety\(o).jpg")
      try caly.prefix(caly.count / 2).write(to: plik)
      do {
        try Przekodowanie.doJpeg(zrodlo: plik, cel: cel, jakosc: 0.9)
        let i = try obraz(cel)
        XCTAssertEqual([i.width, i.height], o == 6 ? [800, 1200] : [1200, 800])
        XCTAssertEqual([UInt8](try Data(contentsOf: cel).suffix(2)), [0xff, 0xd9])
        print("IM8 ucięty JPEG, orientacja \(o): obraz częściowy")
      } catch let b as BladPrzekodowania {
        XCTAssertFalse(FileManager.default.fileExists(atPath: cel.path))
        print("IM8 ucięty JPEG, orientacja \(o): błąd \(b.rawValue)")
      }
    }
  }

  func testNiezapisywalnyCelDajeBladZapisu() throws {
    let zrodlo = try zapisz(try cwiartki(64, 64), "maly.jpg", typ: .jpeg)
    let plikZamiastKatalogu = katalog.appendingPathComponent("plik")
    try Data([1]).write(to: plikZamiastKatalogu)
    XCTAssertThrowsError(try Przekodowanie.doJpeg(zrodlo: zrodlo, cel: plikZamiastKatalogu.appendingPathComponent("x.jpg"), jakosc: 0.9)) { XCTAssertEqual($0 as? BladPrzekodowania, .zapis) }
  }

  func testProfilDisplayP3ZostajeZObrotemIBez() throws {
    let k = try plotno(96, 64, przestrzen: CGColorSpace.displayP3)
    k.setFillColor(CGColor(colorSpace: try XCTUnwrap(CGColorSpace(name: CGColorSpace.displayP3)), components: [1, 0, 0, 1])!)
    k.fill(CGRect(x: 0, y: 0, width: 96, height: 64))
    let czerwien = try XCTUnwrap(k.makeImage())
    for o in [1, 6] {
      let i = try obraz(try przekoduj(try zapisz(czerwien, "p3-\(o).jpg", typ: .jpeg, orientacja: o)))
      XCTAssertEqual(i.colorSpace?.isWideGamutRGB, true, "orientacja \(o)")
      let p = try piksele(i, przestrzen: CGColorSpace.displayP3)(i.width / 2, i.height / 2) // po zamianie na sRGB byłoby ok. [234, 51, 35]
      XCTAssertTrue(bliskie(p, [255, 0, 0], tolerancja: 10), "orientacja \(o): \(p)")
    }
  }

  func testPrzezroczystoscNaBialym() throws {
    let k = try plotno(80, 40, alfa: .premultipliedLast) // lewa połowa niebieska, prawa pusta
    k.setFillColor(CGColor(srgbRed: 40 / 255, green: 70 / 255, blue: 200 / 255, alpha: 1))
    k.fill(CGRect(x: 0, y: 0, width: 40, height: 40))
    let p = try piksele(try obraz(try przekoduj(try zapisz(try XCTUnwrap(k.makeImage()), "alfa.png", typ: .png))))
    XCTAssertTrue(bliskie(p(20, 20), [40, 70, 200]), "\(p(20, 20))")
    XCTAssertTrue(bliskie(p(60, 20), [255, 255, 255]), "\(p(60, 20))")
  }

  func testSzaroscIPng16Bitow() throws {
    let g = try plotno(64, 64, przestrzen: CGColorSpace.genericGrayGamma2_2, alfa: .none)
    g.setFillColor(CGColor(colorSpace: try XCTUnwrap(CGColorSpace(name: CGColorSpace.genericGrayGamma2_2)), components: [0.5, 1])!)
    g.fill(CGRect(x: 0, y: 0, width: 64, height: 64))
    let szary = try XCTUnwrap(g.makeImage())
    for o in [1, 6] {
      let p = try piksele(try obraz(try przekoduj(try zapisz(szary, "szary\(o).jpg", typ: .jpeg, orientacja: o))))(32, 32)
      XCTAssertTrue(bliskie(p, [128, 128, 128], tolerancja: 10), "szarość, orientacja \(o): \(p)")
    }
    try sprawdzCwiartki(try przekoduj(try zapisz(try cwiartki(192, 128, bity: 16), "16.png", typ: .png)), orientacja: 1, 192, 128, "PNG 16 bitów")
  }

  /// Jakość: płynne przejście barw po przekodowaniu różni się średnio najwyżej o 3 z 255 na składową.
  func testJakoscPrzejsciaBarw() throws {
    let w = 256, h = 192, k = try plotno(w, h)
    let b = try XCTUnwrap(k.data).assumingMemoryBound(to: UInt8.self)
    for y in 0..<h { for x in 0..<w {
      let i = y * k.bytesPerRow + x * 4
      b[i] = UInt8(x); b[i + 1] = UInt8(y); b[i + 2] = UInt8((x + y) / 2); b[i + 3] = 255
    } }
    let zrodlo = try XCTUnwrap(k.makeImage())
    let p = try piksele(try obraz(try przekoduj(try zapisz(zrodlo, "przejscie.png", typ: .png))))
    var suma = 0
    for y in 0..<h { for x in 0..<w { suma += zip(p(x, y), [x, y, (x + y) / 2]).reduce(0) { $0 + abs($1.0 - $1.1) } } }
    XCTAssertLessThanOrEqual(Double(suma) / Double(w * h * 3), 3)
  }

  /// Nieudane dekodowanie zostawia bufor pusty: wykryte, zamiast zapisać białe zdjęcie.
  func testPustyBuforPoRysowaniuJestWykryty() throws {
    let k = try plotno(40, 30, alfa: .premultipliedLast)
    XCTAssertFalse(Przekodowanie.narysowano(k))
    k.draw(try cwiartki(40, 30), in: CGRect(x: 0, y: 0, width: 40, height: 30))
    XCTAssertTrue(Przekodowanie.narysowano(k))
  }
}
#endif
