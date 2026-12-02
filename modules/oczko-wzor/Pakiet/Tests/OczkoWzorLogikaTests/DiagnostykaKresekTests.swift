// IM3 (08 fix, KO-275; PU-292): opis liczników dla panelu E2E. Format: „zd=<zdarzenia delegata> t=<echo przypisania (takieSame)> p= d= e= r= z=
// <akcje PolitykaKreski> b=<początki narzędzia> k=<końce> pod=<podmiany wykonane> pom=<pominięte, płótno≠dane> ost=<płótno:dane ostatniej próby>”.
import XCTest
@testable import OczkoWzorLogika

final class DiagnostykaKresekTests: XCTestCase {
  func testPusta() {
    XCTAssertEqual(DiagnostykaKresek().opis, "zd=0 t=0 p=0 d=0 e=0 r=0 z=0 b=0 k=0 pod=0 pom=0 ost=-")
  }
  /// Scen. 102 (PU-292), gdyby B doszła do delegata i zginęła: zd=2 przy jednym zakreśleniu. Gdyby nie doszła: b, k i zd po A bez zmian.
  func testDwieKreskiZPodmiana() {
    var d = DiagnostykaKresek()
    d.poczatekNarzedzia(); d.zdarzenie(.prostujIDopisz); d.koniecNarzedzia(); d.podmiana(plotno: 1, dane: 1, wykonana: true)
    d.zdarzenie(nil) // echo przypisania płótna (takieSame)
    d.poczatekNarzedzia(); d.zdarzenie(.echo); d.koniecNarzedzia(); d.podmiana(plotno: 2, dane: 1, wykonana: false)
    XCTAssertEqual(d.opis, "zd=3 t=1 p=1 d=0 e=1 r=0 z=0 b=2 k=2 pod=1 pom=1 ost=2:1")
  }
  func testWszystkieAkcje() {
    var d = DiagnostykaKresek()
    for a in [PolitykaKreski.Akcja.prostujIDopisz, .dopisz, .echo, .rozjazd, .zmiana, .zmiana] { d.zdarzenie(a) }
    XCTAssertEqual(d.opis, "zd=6 t=0 p=1 d=1 e=1 r=1 z=2 b=0 k=0 pod=0 pom=0 ost=-")
  }
}
