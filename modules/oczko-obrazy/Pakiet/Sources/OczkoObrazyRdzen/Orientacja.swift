// Orientacja EXIF 1–8 (TIFF 6.0 / EXIF: położenie wiersza 0 i kolumny 0) jako przekształcenie dla kontekstu Core Graphics (początek w lewym dolnym
// rogu, y w górę): obraz narysowany w prostokącie szer × wys surowych pikseli trafia w pionie w prostokąt o boku (0, 0). Bez Core Graphics:
// `swift test` także na Linuksie.
struct Orientacja: Equatable {
  /// Współczynniki jak w CGAffineTransform: x' = a·x + c·y + tx, y' = b·x + d·y + ty.
  let a, b, c, d, tx, ty: Double
  /// Szerokość i wysokość wyniku (dla 5–8 boki zamienione).
  let szerokosc, wysokosc: Int

  /// Wartość spoza 1–8 (uszkodzony znacznik) = 1, czyli bez zmian.
  init(exif: Int, szerokosc szer: Int, wysokosc wys: Int) {
    let w = Double(szer), h = Double(wys)
    let m: (Double, Double, Double, Double, Double, Double)
    switch exif {
    case 2: m = (-1, 0, 0, 1, w, 0)    // odbicie w poziomie
    case 3: m = (-1, 0, 0, -1, w, h)   // 180°
    case 4: m = (1, 0, 0, -1, 0, h)    // odbicie w pionie
    case 5: m = (0, -1, -1, 0, h, w)   // odbicie względem przekątnej lewy górny – prawy dolny
    case 6: m = (0, -1, 1, 0, 0, w)    // 90° zgodnie z ruchem wskazówek (iPhone w pionie)
    case 7: m = (0, 1, 1, 0, 0, 0)     // odbicie względem drugiej przekątnej
    case 8: m = (0, 1, -1, 0, h, 0)    // 90° przeciwnie do ruchu wskazówek
    default: m = (1, 0, 0, 1, 0, 0)
    }
    (a, b, c, d, tx, ty) = m
    let zamiana = (5...8).contains(exif)
    szerokosc = zamiana ? wys : szer
    wysokosc = zamiana ? szer : wys
  }
}
