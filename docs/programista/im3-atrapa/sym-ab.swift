// IM3 (08 fix, KO-275): sekwencje „kreska B w oknie podmiany kreski A” (hipoteza A z docs/jakosc/es5-e2e.md §3a) na atrapie IM2.
// Kolejność zdarzeń PencilKit, której nie znamy z dokumentacji, odgrywana w wariantach: zmiana przed/po końcu narzędzia, B zaczęta przed podmianą,
// asynchroniczne echo przypisania płótna. Oczekiwanie w każdym wariancie: dane = 2 kreski zakreślacza (obie odcinkami), płótno = dane po podmianie.
func kreska(_ pts: [(Double, Double)], _ typ: PKInk.InkType) -> PKStroke {
  PKStroke(ink: PKInk(inkType: typ), path: PKStrokePath(controlPoints: pts.enumerated().map { i, p in PKStrokePoint(location: CGPoint(x: p.0, y: p.1), timeOffset: Double(i) * 0.01, size: CGSize(width: 18, height: 18), opacity: 1, force: 1, azimuth: 0, altitude: 1) }, creationDate: Date()), transform: .identity, mask: nil)
}
let fala = (0...40).map { i -> (Double, Double) in let t = Double(i) / 40; return (100 + 300 * t, 200 + 6 * sin(t * 6 * .pi)) }
let falaB = fala.map { ($0.0, $0.1 + 150) }
let prosta = (0...40).map { i -> (Double, Double) in (80 + 6 * Double(i), 306) } // swipe Maestro 20%→80% bez odchylenia (scen. 102)
func ys(_ k: PKStroke) -> Set<Double> { Set(k.path.map { Double($0.location.y) }) }
func petla(_ s: Double = 0.05) { RunLoop.main.run(until: Date().addingTimeInterval(s)) }
var bledy = 0; func spr(_ ok: Bool, _ m: String) { print(ok ? "OK   \(m)" : "BŁĄD \(m)"); if !ok { bledy += 1 } }
func nowy() -> (Widok, NakladkaStrony) { let w = Widok(); let n = NakladkaStrony(); n.plotno.tag = 0; w.nakladki[0] = n; return (w, n) }
func zatwierdz(_ w: Widok, _ n: NakladkaStrony, _ k: PKStroke) { n.plotno.drawing = PKDrawing(strokes: n.plotno.drawing.strokes + [k]); w.canvasViewDrawingDidChange(n.plotno) }
// koniec narzędzia jak w WidokWzoru.canvasViewDidEndUsingTool (część U12)
func koniec(_ w: Widok, _ s: Int) { w.wUzyciu.remove(s); if w.czekaNaPodmiane.contains(s) { w.naprawPlotnaZ(s) } }
func dwieOdcinkami(_ w: Widok, _ n: NakladkaStrony) -> Bool {
  let d = w.rysunki[0]?.strokes ?? []
  return d.count == 2 && d.allSatisfy { ys($0).count == 1 } && n.plotno.drawing.strokes.count == 2 && w.czekaNaPodmiane.isEmpty && w.historia[0]?.count == 2
}
for (nazwa, ksztaltA) in [("fala", fala), ("prosta 0°", prosta)] {
  // W1: zmiana A po końcu narzędzia, B zaczęta 0,2 s później (przed obiegiem pętli z podmianą), zatwierdzona w trakcie oczekiwania
  do { let (w, n) = nowy(); w.wUzyciu.insert(0); koniec(w, 0); zatwierdz(w, n, kreska(ksztaltA, .marker)); w.wUzyciu.insert(0)
       petla(0.3); zatwierdz(w, n, kreska(falaB, .marker)); koniec(w, 0); petla(0.3)
       spr(dwieOdcinkami(w, n), "W1 \(nazwa): B zaczęta przed podmianą A — dane 2 odcinki, płótno 2, bez oczekiwania") }
  // W2: zmiana A w trakcie użycia (przed końcem narzędzia), próby co 0,2 s, koniec A, B w oknie prób
  do { let (w, n) = nowy(); w.wUzyciu.insert(0); zatwierdz(w, n, kreska(ksztaltA, .marker)); petla(0.25); koniec(w, 0); w.wUzyciu.insert(0)
       petla(0.5); zatwierdz(w, n, kreska(falaB, .marker)); koniec(w, 0); petla(1.3)
       spr(dwieOdcinkami(w, n), "W2 \(nazwa): A zatwierdzona w użyciu, B w oknie prób — dane 2 odcinki, płótno 2") }
  // W3: asynchroniczne echo przypisania płótna (zKodu już false) po podmianie A, potem B
  do { let (w, n) = nowy(); zatwierdz(w, n, kreska(ksztaltA, .marker)); petla(); w.canvasViewDrawingDidChange(n.plotno)
       zatwierdz(w, n, kreska(falaB, .marker)); petla()
       spr(dwieOdcinkami(w, n), "W3 \(nazwa): echo przypisania po podmianie — bez wpisu historii, B policzona") }
  // W4: B zatwierdzona, zanim jakakolwiek podmiana A się wykona (oba zdarzenia w jednym obiegu)
  do { let (w, n) = nowy(); zatwierdz(w, n, kreska(ksztaltA, .marker)); zatwierdz(w, n, kreska(falaB, .marker)); petla()
       spr(dwieOdcinkami(w, n), "W4 \(nazwa): A i B przed podmianą — jedna podmiana naprawia obie") }
  // W5: echo krzywej A przychodzi po zatwierdzeniu B (spóźnione zdarzenie z płótnem = dane + 1 już po B nie występuje; tu płótno = [A, B] przed podmianą)
  do { let (w, n) = nowy(); zatwierdz(w, n, kreska(ksztaltA, .marker)); w.canvasViewDrawingDidChange(n.plotno); zatwierdz(w, n, kreska(falaB, .marker)); w.canvasViewDrawingDidChange(n.plotno); petla()
       spr(dwieOdcinkami(w, n), "W5 \(nazwa): podwójne zdarzenia A i B — bez dodatkowych wpisów historii") }
}
print(bledy == 0 ? "wynik: 0 błędów" : "wynik: \(bledy) błędów"); exit(bledy == 0 ? 0 : 1)
