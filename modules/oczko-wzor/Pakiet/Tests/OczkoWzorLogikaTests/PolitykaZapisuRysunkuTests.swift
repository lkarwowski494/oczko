// FX4 (KO-258, PU-008): po restarcie 1 zakreślenie zamiast 2. Kreska zatwierdzona tuż przed zabiciem procesu czekała na zegar 1 s (ADR-0012) i ginęła.
// Wyrocznia: kreska albo cofnięcie poza pociągnięciem → zapis od razu; w trakcie pociągnięcia zapis czeka do końca narzędzia.
import XCTest
@testable import OczkoWzorLogika

final class PolitykaZapisuRysunkuTests: XCTestCase {
  func testZatwierdzonaKreskaPozaPociagnieciemZapisujeOdRazu() {
    XCTAssertTrue(PolitykaZapisuRysunku.zapiszOdRazu(.zmianaPlotna(trwaPociagniecie: false)))
  }
  func testZmianaWTrakciePociagnieciaCzekaNaKoniecNarzedzia() {
    XCTAssertFalse(PolitykaZapisuRysunku.zapiszOdRazu(.zmianaPlotna(trwaPociagniecie: true)))
  }
  func testCofniecieZapisujeOdRazu() {
    XCTAssertTrue(PolitykaZapisuRysunku.zapiszOdRazu(.cofniecie))
  }
  func testKoniecNarzedziaZapisujeTylkoGdyStronaCzeka() {
    XCTAssertTrue(PolitykaZapisuRysunku.zapiszOdRazu(.koniecNarzedzia(czekaNaZapis: true)))
    XCTAssertFalse(PolitykaZapisuRysunku.zapiszOdRazu(.koniecNarzedzia(czekaNaZapis: false)))
  }
}

/// Przebieg scenariusza 100 na prawdziwej `KolejkaRysunkow`: kreska, kreska, cofnięcie, kreska, zabicie procesu zaraz potem (zegar 1 s nie zdążył).
/// Rysunek strony to napis z kresek; „dysk” = ostatni zapisany plik oczekujący strony.
final class ZabicieProcesuPoKresceTests: XCTestCase {
  private final class Widok {
    let kolejka = KolejkaRysunkow()
    var plotno = ""            // dane widoku (rysunki[s])
    var dysk: String?          // ostatni zapis pliku oczekującego
    var czekaNaZapis = false   // doZapisu

    func zmiana(_ z: PolitykaZapisuRysunku.Zdarzenie) {
      kolejka.dodaj(wzorId: "w", strona: 0, dane: Data(plotno.utf8))
      czekaNaZapis = true
      if PolitykaZapisuRysunku.zapiszOdRazu(z) { zapisz() }
    }
    func zapisz() {
      _ = kolejka.zapisz { _, d in self.dysk = String(decoding: d, as: UTF8.self); return "plik" }
      czekaNaZapis = false
    }
    func kreska(_ k: String) { plotno += k; zmiana(.zmianaPlotna(trwaPociagniecie: false)) }
    func cofnij() { plotno = String(plotno.dropLast()); zmiana(.cofniecie) }
  }

  func testKreskaZaraPrzedZabiciemProcesuJestNaDysku() {
    let w = Widok()
    w.kreska("A"); w.kreska("B")
    w.cofnij()
    w.kreska("C")
    // zabicie procesu (SIGKILL): zegar nie zadziała, nic więcej się nie zapisuje
    XCTAssertEqual(w.dysk, "AC", "na dysku ma być stan z ostatniej kreski (2 zakreślenia), nie sprzed niej")
  }
}
