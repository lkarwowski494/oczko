// swift-tools-version:5.9
import PackageDescription

// Rdzeń modułu `oczko-obrazy` (ADR-0045): przekodowanie zdjęcia przez ImageIO i Core Graphics, bez UIKit — `swift test` na macOS sprawdza ten sam
// kod, który pod kompiluje do aplikacji (podspec `source_files`). Na Linuksie (bez ImageIO) kompiluje się i sprawdza tylko Orientacja.swift.
// Uruchomienie: cd modules/oczko-obrazy/Pakiet && swift test
let package = Package(
  name: "OczkoObrazyRdzen",
  platforms: [.macOS(.v14)],
  products: [.library(name: "OczkoObrazyRdzen", targets: ["OczkoObrazyRdzen"])],
  targets: [
    .target(name: "OczkoObrazyRdzen", path: "Sources/OczkoObrazyRdzen"),
    .testTarget(name: "OczkoObrazyRdzenTests", dependencies: ["OczkoObrazyRdzen"], path: "Tests/OczkoObrazyRdzenTests", exclude: ["zdjecia"]),
  ]
)
