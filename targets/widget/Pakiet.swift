// Pakiet widżetów celu OczkoWidget: tylko Live Activity sesji (ADR-0007; widżet ekranu głównego poza wersją 1).
import SwiftUI
import WidgetKit

@main
struct OczkoPakiet: WidgetBundle {
  // SONDA ADR-0044 §2 (KO-309, kod jednorazowy): karta AlarmKit tylko na iOS 26+; cel wdrożenia 18.0 bez zmian.
  // Jeśli `if #available` w WidgetBundleBuilder się nie kompiluje: najmniejsze obejście = osobny `WidgetBundle` pod `@available(iOS 26, *)` zwracany z `body` (opis w PRZEKAZANIU).
  var body: some Widget {
    OczkoAktywnosc()
    if #available(iOS 26, *) { OczkoSondaKarta() }
  }
}
