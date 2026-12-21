// SONDA ADR-0044 §2 (KO-309), kod jednorazowy: intencje przycisków karty AlarmKit „Wznów/Pauza” i „Stop”, jak w przykładzie Apple
// („Scheduling an alarm with AlarmKit”, AppIntents.swift: `LiveActivityIntent` wołająca AlarmManager). Domyślna polityka uwierzytelniania
// (bez `.alwaysAllowed`) — mierzymy zachowanie systemu jak w przykładzie; „+1 (sonda)” to ta sama `OczkoStuknij` co w naszej Live Activity.
// Kompilowane do aplikacji i do widżetu (`_shared`, apple-targets); perform() działa w procesie aplikacji.
import AlarmKit
import AppIntents
import Foundation

@available(iOS 26, *)
struct OczkoSondaPauza: LiveActivityIntent {
  static var title: LocalizedStringResource = "Pause or resume probe"
  static var isDiscoverable: Bool = false

  @Parameter(title: "Alarm")
  var alarmId: String
  @Parameter(title: "Resume")
  var wznow: Bool

  init() { alarmId = ""; wznow = false }
  init(alarmId: String, wznow: Bool) { self.alarmId = alarmId; self.wznow = wznow }

  func perform() throws -> some IntentResult {
    if let id = UUID(uuidString: alarmId) {
      if wznow { try AlarmManager.shared.resume(id: id) } else { try AlarmManager.shared.pause(id: id) }
    }
    return .result()
  }
}

@available(iOS 26, *)
struct OczkoSondaStop: LiveActivityIntent {
  static var title: LocalizedStringResource = "Stop probe"
  static var isDiscoverable: Bool = false

  @Parameter(title: "Alarm")
  var alarmId: String

  init() { alarmId = "" }
  init(alarmId: String) { self.alarmId = alarmId }

  func perform() throws -> some IntentResult {
    if let id = UUID(uuidString: alarmId) { try AlarmManager.shared.cancel(id: id) }
    return .result()
  }
}
