// Przekodowanie zdjęcia do JPEG (P-219 2A, ADR-0045): te same wymiary w pikselach, piksele obrócone do pionu, profil kolorów źródła, przezroczystość
// na białym tle, bez metadanych źródła (EXIF, GPS, XMP — nowy plik powstaje z samych pikseli). Źródło jest tylko czytane.
// Pamięć: dekodowanie bez pamięci podręcznej ImageIO; bufor szer × wys × 4 B powstaje tylko, gdy trzeba obrócić albo zmienić format pikseli.
#if canImport(ImageIO)
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

enum BladPrzekodowania: String, Error {
  case uszkodzony // nie da się odczytać obrazu (także brak pliku)
  case pamiec     // system nie dał bufora na piksele
  case kodowanie  // ImageIO nie zapisało JPEG
  case zapis      // plik wynikowy nie powstał (np. pełny dysk)
}

enum Przekodowanie {
  /// Zapis atomowy na końcu: przy każdym błędzie pod `cel` nie ma pliku, a wynik nigdy nie jest ucięty.
  static func doJpeg(zrodlo: URL, cel: URL, jakosc: Double) throws {
    let dane = try autoreleasepool { try jpeg(zrodlo: zrodlo, jakosc: jakosc) }
    do {
      try FileManager.default.createDirectory(at: cel.deletingLastPathComponent(), withIntermediateDirectories: true)
      try dane.write(to: cel, options: .atomic)
    } catch {
      throw BladPrzekodowania.zapis
    }
  }

  private static func jpeg(zrodlo: URL, jakosc: Double) throws -> Data {
    let bezPamieci = [kCGImageSourceShouldCache: false] as CFDictionary
    guard let src = CGImageSourceCreateWithURL(zrodlo as CFURL, bezPamieci) else { throw BladPrzekodowania.uszkodzony }
    let indeks = CGImageSourceGetPrimaryImageIndex(src) // HEIF: obraz główny nie musi być pierwszy
    guard let obraz = CGImageSourceCreateImageAtIndex(src, indeks, bezPamieci), obraz.width > 0, obraz.height > 0 else { throw BladPrzekodowania.uszkodzony }
    let wlasciwosci = CGImageSourceCopyPropertiesAtIndex(src, indeks, bezPamieci) as? [CFString: Any]
    let exif = (wlasciwosci?[kCGImagePropertyOrientation] as? NSNumber)?.intValue ?? 1

    let gotowy = (exif == 1 && doZapisuWprost(obraz)) ? obraz : try wPionie(obraz, exif: exif)
    let dane = NSMutableData()
    guard let cel = CGImageDestinationCreateWithData(dane as CFMutableData, UTType.jpeg.identifier as CFString, 1, nil) else { throw BladPrzekodowania.kodowanie }
    CGImageDestinationAddImage(cel, gotowy, [kCGImageDestinationLossyCompressionQuality: jakosc] as CFDictionary)
    guard CGImageDestinationFinalize(cel), dane.length > 0 else { throw BladPrzekodowania.kodowanie }
    return dane as Data
  }

  /// Piksele, które JPEG przyjmuje bez pośredniego bufora: 8 bitów, bez przezroczystości, zwykłe RGB albo skala szarości.
  private static func doZapisuWprost(_ obraz: CGImage) -> Bool {
    guard obraz.bitsPerComponent == 8, nieprzezroczysty(obraz), let p = obraz.colorSpace, p.model == .rgb || p.model == .monochrome else { return false }
    return !hdr(p)
  }

  private static func nieprzezroczysty(_ obraz: CGImage) -> Bool {
    switch obraz.alphaInfo {
    case .none, .noneSkipFirst, .noneSkipLast: return true
    default: return false
    }
  }

  private static func hdr(_ p: CGColorSpace) -> Bool { CGColorSpaceUsesITUR_2100TF(p) || CGColorSpaceUsesExtendedRange(p) }

  /// Profil źródła, jeśli da się w nim rysować; HDR → Display P3; pozostałe (szarość, CMYK, paleta) → sRGB.
  private static func przestrzen(_ obraz: CGImage) -> CGColorSpace? {
    guard let p = obraz.colorSpace, p.model == .rgb else { return CGColorSpace(name: CGColorSpace.sRGB) }
    if !hdr(p), p.supportsOutput { return p }
    return CGColorSpace(name: hdr(p) || p.isWideGamutRGB ? CGColorSpace.displayP3 : CGColorSpace.sRGB)
  }

  private static func wPionie(_ obraz: CGImage, exif: Int) throws -> CGImage {
    let o = Orientacja(exif: exif, szerokosc: obraz.width, wysokosc: obraz.height)
    guard let profil = przestrzen(obraz),
          let k = CGContext(data: nil, width: o.szerokosc, height: o.wysokosc, bitsPerComponent: 8, bytesPerRow: 0, space: profil,
                            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { throw BladPrzekodowania.pamiec }
    k.clear(CGRect(x: 0, y: 0, width: o.szerokosc, height: o.wysokosc)) // zera: podstawa kontroli `narysowano`
    k.interpolationQuality = .none // piksel w piksel, bez wygładzania
    k.saveGState()
    k.concatenate(CGAffineTransform(a: o.a, b: o.b, c: o.c, d: o.d, tx: o.tx, ty: o.ty))
    k.draw(obraz, in: CGRect(x: 0, y: 0, width: obraz.width, height: obraz.height))
    k.restoreGState()
    // Rysowanie nie zgłasza błędu dekodowania: bufor zostaje pusty, a zapis wyglądałby na udany. Pusty = błąd, nie białe zdjęcie w projekcie.
    if nieprzezroczysty(obraz), !narysowano(k) { throw BladPrzekodowania.uszkodzony }
    k.setBlendMode(.destinationOver) // białe tło pod przezroczystością
    k.setFillColor(CGColor(gray: 1, alpha: 1))
    k.fill(CGRect(x: 0, y: 0, width: o.szerokosc, height: o.wysokosc))
    guard let wynik = k.makeImage() else { throw BladPrzekodowania.pamiec }
    return wynik
  }

  /// Krycie (bajt A z RGBA) w środku i w czterech punktach wewnątrz obrazu.
  static func narysowano(_ k: CGContext) -> Bool {
    guard let dane = k.data else { return false }
    let b = dane.assumingMemoryBound(to: UInt8.self)
    let ulamki = [(2, 2), (1, 1), (3, 1), (1, 3), (3, 3)]
    return ulamki.allSatisfy { b[k.height * $0.1 / 4 * k.bytesPerRow + k.width * $0.0 / 4 * 4 + 3] > 0 }
  }
}
#endif
