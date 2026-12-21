// SONDA ADR-0044 §2 pkt 3 (KO-309), kod jednorazowy: Live Activity AlarmKit (stan odliczania / pauzy) z trzema przyciskami —
// (a) „+1 (sonda)” = ta sama intencja `OczkoStuknij(rodzaj: "plus")` co w naszej Live Activity (X-DZ-10, bez zmian), (b) „Wznów/Pauza”, (c) „Stop”.
// Teksty robocze, angielskie, bez tłumaczeń (sonda nie trafia do użytkowników).
import ActivityKit
import AlarmKit
import AppIntents
import SwiftUI
import WidgetKit

@available(iOS 26, *)
struct OczkoSondaKarta: Widget {
  var body: some WidgetConfiguration {
    ActivityConfiguration(for: AlarmAttributes<OczkoSondaMeta>.self) { kontekst in
      SondaWidok(stan: kontekst.state)
        .padding()
    } dynamicIsland: { kontekst in
      DynamicIsland {
        DynamicIslandExpandedRegion(.bottom) { SondaWidok(stan: kontekst.state) }
      } compactLeading: {
        Image(systemName: "alarm")
      } compactTrailing: {
        Text("probe")
      } minimal: {
        Image(systemName: "alarm")
      }
    }
  }
}

@available(iOS 26, *)
struct SondaWidok: View {
  let stan: AlarmPresentationState

  private var wPauzie: Bool {
    if case .paused = stan.mode { return true }
    return false
  }

  var body: some View {
    VStack(spacing: 8) {
      Text(wPauzie ? "Oczko probe (paused)" : "Oczko probe").font(.headline)
      HStack(spacing: 8) {
        Button(intent: OczkoStuknij(rodzaj: "plus")) { Text("+1 (probe)") }
        Button(intent: OczkoSondaPauza(alarmId: stan.alarmID.uuidString, wznow: wPauzie)) { Text(wPauzie ? "Resume" : "Pause") }
        Button(intent: OczkoSondaStop(alarmId: stan.alarmID.uuidString)) { Text("Stop") }
      }
    }
  }
}
