// IM3 (08 fix, KO-275; PU-292, docs/jakosc/es5-e2e.md §3–3a): liczniki zdarzeń płótna strony dla panelu E2E `e2e-wzor-rozjazdy` („diag: …”).
// Rozróżnia hipotezę A (kreska B dochodzi do delegata, ale ginie w oknie podmiany U12) od B (dotyk XCUI nie staje się kreską PencilKit): bez wpływu
// na dane, historię i zapis — widok tylko liczy i zgłasza. Czysta struktura, test w `swift test`.
public struct DiagnostykaKresek: Equatable, Sendable {
  private var zdarzenia = 0, echoPrzypisania = 0, poczatki = 0, konce = 0, podmiany = 0, pominiete = 0
  private var akcje: [PolitykaKreski.Akcja: Int] = [:]
  private var ostatniaProba: (plotno: Int, dane: Int)?
  public init() {}
  /// Zdarzenie delegata spoza kodu (`zKodu` = false); `nil` = echo przypisania (`takieSame`), przed decyzją `PolitykaKreski`.
  public mutating func zdarzenie(_ akcja: PolitykaKreski.Akcja?) {
    zdarzenia += 1
    if let a = akcja { akcje[a, default: 0] += 1 } else { echoPrzypisania += 1 }
  }
  public mutating func poczatekNarzedzia() { poczatki += 1 }
  public mutating func koniecNarzedzia() { konce += 1 }
  /// Próba podmiany płótna (`naprawPlotna`) poza pociągnięciem: liczba kresek płótna i danych przed przypisaniem.
  public mutating func podmiana(plotno: Int, dane: Int, wykonana: Bool) {
    ostatniaProba = (plotno, dane)
    if wykonana { podmiany += 1 } else { pominiete += 1 }
  }
  public var opis: String {
    let a = { (x: PolitykaKreski.Akcja) in akcje[x, default: 0] }
    let ost = ostatniaProba.map { "\($0.plotno):\($0.dane)" } ?? "-"
    return "zd=\(zdarzenia) t=\(echoPrzypisania) p=\(a(.prostujIDopisz)) d=\(a(.dopisz)) e=\(a(.echo)) r=\(a(.rozjazd)) z=\(a(.zmiana)) b=\(poczatki) k=\(konce) pod=\(podmiany) pom=\(pominiete) ost=\(ost)"
  }
  public static func == (l: DiagnostykaKresek, r: DiagnostykaKresek) -> Bool { l.opis == r.opis }
}
