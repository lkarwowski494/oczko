// Próba U7-B (ADR-0038, P-1186; PB2): czy Live Activity przy zawieszonym procesie aplikacji na URZĄDZENIU
// M1 — `Text(timerInterval:)` idzie dalej, M2 — `ProgressView(timerInterval:)` idzie dalej, M3 — widok przerysowuje się po `staleDate` (`context.isStale`).
// Cały plik istnieje tylko w buildzie z flagą kompilacji OCZKO_PROTOTYP_B (SWIFT_ACTIVE_COMPILATION_CONDITIONS ustawia wejście `proba_u7b` w testflight.yml
// tej gałęzi); w buildzie wydania i w e2e plik jest pusty (kontrola: docs/architektura/eksperymenty/1-0-2/prototyp-b/kontrola-flagi.mjs).
// Bez gestu i bez ustawienia w interfejsie: przebieg 1 startuje sam ok. 5 s po otwarciu aplikacji, kolejny przez przycisk „Nowy przebieg” w oknie dziennika.
// Prototyp NIE aktualizuje Live Activity po starcie (aktualizacja z aplikacji unieważniłaby pomiar). Dziennik: Documents/proba-u7b.log.
#if OCZKO_PROTOTYP_B
import ActivityKit
import Foundation
import UIKit

public enum PrototypB {
  /// `staleDate` = start + 120 s (ADR-0038 pkt 3). Ta sama stała jest w widżecie (`ProbaU7B.progStaleSekundy`, targets/widget/Aktywnosc.swift); kontrola-flagi.mjs sprawdza zgodność.
  public static let progStaleSekundy: Double = 120
  public static let identyfikatorLicznika = "proba-u7b" // po nim widżet odróżnia kartę próby od zwykłej karty

  private static let blokada = NSLock()
  private static var przebieg = 0 // numer ostatnio uruchomionego przebiegu; 0 = jeszcze nie było
  private static var staleDate: Date?
  private static var trwaStart = false
  private static var oknoWidoczne = false

  /// Wołane przy utworzeniu modułu i przy każdym powrocie aplikacji na pierwszy plan.
  /// Brak przebiegu → start (po 5 s). Przebieg po `staleDate` → okno z dziennikiem. Wcześniej (np. podwójne wywołanie przy zimnym starcie) → nic.
  public static func naPierwszymPlanie() {
    blokada.lock(); defer { blokada.unlock() }
    if przebieg == 0 {
      if !trwaStart { trwaStart = true; zacznij(opoznienieSekundy: 5) }
      return
    }
    zapisz("powrót na pierwszy plan; odczyt activityState: \(odczytStanow())")
    if let s = staleDate, Date() > s, !oknoWidoczne {
      oknoWidoczne = true
      DispatchQueue.main.async { pokazOkno() }
    }
  }

  /// Start przebiegu: kończy poprzednie aktywności, prosi o nową ze `staleDate` i dopisuje do dziennika. Wołać pod blokadą (albo z przycisku okna).
  private static func zacznij(opoznienieSekundy: Double) {
    Task {
      try? await Task.sleep(nanoseconds: UInt64(opoznienieSekundy * 1_000_000_000)) // aplikacja na pierwszym planie
      let start = Date()
      let stale = start.addingTimeInterval(progStaleSekundy)
      let numer: Int = blokada.withLock { // withLock zamiast lock()/unlock(): w kontekście async lock() jest zakazany (Swift 6)
        przebieg += 1
        staleDate = stale
        trwaStart = false
        return przebieg
      }
      let startMs = Int64((start.timeIntervalSince1970 * 1000).rounded(.down))
      let stan = StanEkranuBlokady(wersja: 3, licznikId: identyfikatorLicznika, nazwa: "Próba U7-B", wartosc: numer, znaczenie: .skonczone, glowa: nil,
                                   ostatniPlusMs: startMs, dzien: "2026-11-30", dzienDozwolony: true, sesjaStartMs: nil, pro: false, proWaznoscDo: nil,
                                   dniWMiesiacu: [], przypomnienia: [], zablokowany: false)
      do {
        for a in Activity<OczkoAtrybuty>.activities { await a.end(nil, dismissalPolicy: .immediate) }
        let tresc = ActivityContent(state: StanAktywnosci(stan: stan, uwaga: nil, jezyk: "pl"), staleDate: stale)
        let a = try Activity<OczkoAtrybuty>.request(attributes: OczkoAtrybuty(urzadzenie: "proba-u7b"), content: tresc, pushType: nil)
        zapisz("start przebiegu \(numer); id=\(a.id); staleDate=\(znacznik(stale)); stan=\(a.activityState)")
        Task { for await s in a.activityStateUpdates { zapisz("przebieg \(numer): activityStateUpdates → \(s)") } }
      } catch {
        zapisz("przebieg \(numer): BŁĄD Activity.request: \(error)")
      }
    }
  }

  private static func odczytStanow() -> String {
    let lista = Activity<OczkoAtrybuty>.activities
    if lista.isEmpty { return "brak aktywności (karta zakończona albo zamknięta)" }
    return lista.map { "\($0.id.prefix(8))=\($0.activityState)" }.joined(separator: ", ")
  }

  private static func znacznik(_ d: Date) -> String {
    let f = ISO8601DateFormatter()
    f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    return f.string(from: d)
  }

  private static var plik: URL {
    FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("proba-u7b.log")
  }

  private static func zapisz(_ tekst: String) {
    let linia = "\(znacznik(Date())) \(tekst)\n"
    let p = plik
    if let h = try? FileHandle(forWritingTo: p) {
      defer { try? h.close() }
      _ = try? h.seekToEnd()
      try? h.write(contentsOf: Data(linia.utf8))
    } else {
      try? linia.write(to: p, atomically: true, encoding: .utf8)
    }
  }

  private static func pokazOkno() {
    guard let scena = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).first(where: { $0.activationState == .foregroundActive }),
          var gora = scena.keyWindow?.rootViewController else {
      blokada.lock(); oknoWidoczne = false; blokada.unlock()
      return
    }
    while let p = gora.presentedViewController { gora = p }
    let dziennik = (try? String(contentsOf: plik, encoding: .utf8)) ?? "(brak dziennika)"
    let okno = UIAlertController(title: "Próba U7-B — dziennik (przebieg \(przebieg))", message: dziennik, preferredStyle: .alert)
    okno.addAction(UIAlertAction(title: "Nowy przebieg", style: .default) { _ in
      blokada.lock(); oknoWidoczne = false; trwaStart = true; blokada.unlock()
      zacznij(opoznienieSekundy: 5)
    })
    okno.addAction(UIAlertAction(title: "Zamknij", style: .cancel) { _ in
      blokada.lock(); oknoWidoczne = false; blokada.unlock()
    })
    gora.present(okno, animated: true)
  }
}
#endif
