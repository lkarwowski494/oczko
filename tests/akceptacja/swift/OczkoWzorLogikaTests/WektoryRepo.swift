// TQ2 (rola 07, P-1203): wektory 1.0.3 czytane z repo (jedno źródło prawdy, bez kopii w pakiecie): korzeń = pierwszy katalog nad tym plikiem z `docs/architektura`.
// Działa w `tests/akceptacja/swift/` i po przeniesieniu przez 08 do `modules/oczko-wzor/Pakiet/Tests/OczkoWzorLogikaTests/` (wzór: modules/oczko-reguly/Tests/OczkoRegulyTests/Repo.swift).
import Foundation

enum WektoryRepo {
  static let korzen: URL = {
    var u = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
    while u.path != "/" {
      if FileManager.default.fileExists(atPath: u.appendingPathComponent("docs/architektura").path) { return u }
      u = u.deletingLastPathComponent()
    }
    return u
  }()
  /// Wektory U12/U13 roli 05 (`docs/architektura/1-0-3.md` § „Wektory dla 07”: źródło prawdy dla 07).
  static let u12 = korzen.appendingPathComponent("docs/architektura/eksperymenty/1-0-3/prostowanie/Tests/ProstowanieTests/wektory-u12.json")
  static let u13 = korzen.appendingPathComponent("docs/architektura/eksperymenty/1-0-3/prostowanie/Tests/ProstowanieTests/wektory-u13.json")
  /// Wektory CE i KR (`docs/architektura/wektory-1-0-3.json`).
  static let w103 = korzen.appendingPathComponent("docs/architektura/wektory-1-0-3.json")
}
