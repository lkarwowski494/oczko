// SONDA ADR-0044 §2 (KO-309): metadane alarmu. Ten sam typ (nazwa i pola) w module aplikacji i w widżecie — kopia modules/oczko-sonda-alarmkit/ios/SondaMeta.swift.
import AlarmKit
import Foundation

@available(iOS 26, *)
public struct OczkoSondaMeta: AlarmMetadata {
  public var licznikId: String
  public init(licznikId: String) { self.licznikId = licznikId }
}
