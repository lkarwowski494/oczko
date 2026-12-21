// SONDA ADR-0044 §2 (KO-309), kod jednorazowy: sondaAlarmKitStart(licznikId) / sondaAlarmKitStop() pod `#available(iOS 26, *)`.
// Zmienna sondy: czy `OczkoStuknij` stuknięta z karty Live Activity AlarmKit (stan pauzy) działa bez Face ID. Bez zmian w bazie i dzienniku.
import AlarmKit
import ExpoModulesCore
import Foundation
import SwiftUI

internal final class SondaNiedostepna: Exception, @unchecked Sendable {
  override var reason: String { "AlarmKit probe needs iOS 26 or newer and the Alarms permission" }
}

@available(iOS 26, *)
actor SondaAlarmKit {
  static let wspolny = SondaAlarmKit()
  private var ostatni: UUID?

  func start(licznikId: String) async throws -> String {
    let zgoda = try await AlarmManager.shared.requestAuthorization()
    guard zgoda == .authorized else { throw SondaNiedostepna() }
    if let stary = ostatni { try? AlarmManager.shared.cancel(id: stary); ostatni = nil } // jedna karta sondy naraz

    let przycisk = { (tekst: LocalizedStringResource, ikona: String) in
      AlarmButton(text: tekst, textColor: .white, systemImageName: ikona)
    }
    // Sygnatury sprawdzone z dokumentacją Apple i przykładem c2045ce0bff8 (IM7). `Alert(title:stopButton:)` jest od 26.1 oznaczone jako przestarzałe (nowy init bez stopButton: iOS 26.1+),
    // ale działa w każdym SDK 26.x — sonda zostaje przy nim, by kompilować także z SDK 26.0.
    let alert = AlarmPresentation.Alert(title: "Oczko probe", stopButton: przycisk("Stop", "stop.fill"))
    let odliczanie = AlarmPresentation.Countdown(title: "Oczko probe", pauseButton: przycisk("Pause", "pause.fill"))
    let pauza = AlarmPresentation.Paused(title: "Oczko probe (paused)", resumeButton: przycisk("Resume", "play.fill"))
    let atrybuty = AlarmAttributes(
      presentation: AlarmPresentation(alert: alert, countdown: odliczanie, paused: pauza),
      metadata: OczkoSondaMeta(licznikId: licznikId),
      tintColor: .orange)
    // Długi czas odliczania (ADR-0044 §2 pkt 2: np. 6 h); limit długości — [DO USTALENIA] na urządzeniu.
    let konfiguracja = AlarmManager.AlarmConfiguration.timer(duration: 6 * 3600, attributes: atrybuty, stopIntent: nil, secondaryIntent: nil)
    let id = UUID()
    _ = try await AlarmManager.shared.schedule(id: id, configuration: konfiguracja)
    try AlarmManager.shared.pause(id: id) // karta w stanie pauzy; odliczanie nie zacznie się samo
    ostatni = id
    return id.uuidString
  }

  func stop() throws {
    if let id = ostatni { try AlarmManager.shared.cancel(id: id); ostatni = nil }
  }
}

public class OczkoSondaAlarmKitModule: Module {
  public func definition() -> ModuleDefinition {
    Name("OczkoSondaAlarmKit")

    AsyncFunction("sondaAlarmKitStart") { (licznikId: String) async throws -> String in
      if #available(iOS 26, *) { return try await SondaAlarmKit.wspolny.start(licznikId: licznikId) }
      throw SondaNiedostepna()
    }
    AsyncFunction("sondaAlarmKitStop") { () async throws in
      if #available(iOS 26, *) { try await SondaAlarmKit.wspolny.stop() }
    }
  }
}
