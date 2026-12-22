// Most JS ↔ Swift (Expo Modules API, ADR-0045): przekodowanie zdjęcia do JPEG w pionie i bez metadanych. Rdzeń: Pakiet/Sources/OczkoObrazyRdzen.
// Własna kolejka szeregowa `.userInitiated`: praca zlecona z priorytetem tła czekała na procesor ponad minutę (DG5), wątek główny zostaje wolny,
// a wspólna kolejka funkcji Expo nie stoi przez czas kodowania. Szeregowa = najwyżej jedno duże zdjęcie rozpakowane w pamięci naraz.
import ExpoModulesCore
import Foundation

public class OczkoObrazyModule: Module {
  private static let kolejka = DispatchQueue(label: "oczko.obrazy", qos: .userInitiated)

  public func definition() -> ModuleDefinition {
    Name("OczkoObrazy")

    AsyncFunction("przekodujDoJpeg") { (sciezka: String, jakosc: Double) throws -> String in
      let katalog = URL.cachesDirectory.appendingPathComponent("OczkoObrazy", isDirectory: true)
      let cel = katalog.appendingPathComponent("\(UUID().uuidString).jpg")
      do {
        try Przekodowanie.doJpeg(zrodlo: URL(fileURLWithPath: sciezka), cel: cel, jakosc: jakosc)
      } catch let blad as BladPrzekodowania {
        throw Exception(name: "OczkoObrazy", description: blad.rawValue)
      }
      return cel.path
    }.runOnQueue(Self.kolejka)
  }
}
