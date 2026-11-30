// swift-tools-version:5.9
import PackageDescription

// AR2 (rola 05 fix, KO-265): prototypy czystych funkcji — U12 prostowanie kreski zakreślacza (ADR-0040), U13 skala wzoru przy pierwszym otwarciu (ADR-0041). Foundation, bez PencilKit — `swift test` na macOS i Linuksie.
// 08 przenosi `Sources/Prostowanie/ProstowanieKreski.swift` i `SkalaWzoru.swift` do `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/` bez zmian, a testy z wektorami do `Tests/OczkoWzorLogikaTests/`.
// Uruchomienie: cd docs/architektura/eksperymenty/1-0-3/prostowanie && swift test
let package = Package(
  name: "Prostowanie",
  platforms: [.macOS(.v14)],
  targets: [
    .target(name: "Prostowanie", path: "Sources/Prostowanie"),
    .testTarget(name: "ProstowanieTests", dependencies: ["Prostowanie"], path: "Tests/ProstowanieTests", resources: [.copy("wektory-u12.json"), .copy("wektory-u13.json")]),
  ]
)
