// Kiedy widok zapisuje rysunek zmienionej strony (FX4, KO-258, PU-008): okno „ostatnia sekunda” z ADR-0012 (zegar RYSUNEK_ZAPIS_MS) gubiło kreskę, gdy proces
// kończył się szybciej niż zegar (zabicie procesu: SIGKILL, bez powiadomienia o tle). Rysunek strony zapisujemy od razu po zatwierdzeniu kreski albo cofnięcia;
// zegar zostaje górnym limitem zapisu. Bez UIKit/PencilKit — `swift test` na macOS i Linuksie.
import Foundation

public enum PolitykaZapisuRysunku {
  /// Co się stało na stronie, której rysunek czeka na zapis.
  public enum Zdarzenie: Equatable, Sendable {
    /// Płótno zgłosiło zmianę (kreska zatwierdzona, wymazanie, ZA1); `trwaPociagniecie` = narzędzie jeszcze działa na tej stronie.
    case zmianaPlotna(trwaPociagniecie: Bool)
    /// Cofnięcie ostatniej kreski z JS (zawsze poza pociągnięciem).
    case cofniecie
    /// Koniec użycia narzędzia na stronie; `czekaNaZapis` = rysunek strony jest już zmieniony i niezapisany.
    case koniecNarzedzia(czekaNaZapis: Bool)
  }

  /// true = zapisz w następnym obiegu pętli głównej, bez czekania na zegar.
  public static func zapiszOdRazu(_ z: Zdarzenie) -> Bool {
    switch z {
    case .zmianaPlotna(let trwaPociagniecie): return !trwaPociagniecie
    case .cofniecie: return true
    case .koniecNarzedzia(let czekaNaZapis): return czekaNaZapis
    }
  }
}
