func kreska(_ pts: [(Double, Double)], _ typ: PKInk.InkType) -> PKStroke {
  PKStroke(ink: PKInk(inkType: typ), path: PKStrokePath(controlPoints: pts.enumerated().map { i, p in PKStrokePoint(location: CGPoint(x: p.0, y: p.1), timeOffset: Double(i) * 0.01, size: CGSize(width: 18, height: 18), opacity: 1, force: 1, azimuth: 0, altitude: 1) }, creationDate: Date()), transform: .identity, mask: nil)
}
let fala = (0...40).map { i -> (Double, Double) in let t = Double(i) / 40; return (100 + 300 * t, 200 + 6 * sin(t * 6 * .pi)) }
let w = Widok(); let n = NakladkaStrony(); n.plotno.tag = 0; w.nakladki[0] = n
func ys(_ k: PKStroke) -> Set<Double> { Set(k.path.map { Double($0.location.y) }) }
func petla() { RunLoop.main.run(until: Date().addingTimeInterval(0.05)) }
var bledy = 0; func spr(_ ok: Bool, _ m: String) { print(ok ? "OK   \(m)" : "BŁĄD \(m)"); if !ok { bledy += 1 } }
// 1. nowa krzywa kreska zakreślacza
let krzywa = kreska(fala, .marker)
n.plotno.drawing = PKDrawing(strokes: [krzywa]); w.canvasViewDrawingDidChange(n.plotno)
spr(w.rysunki[0]!.strokes.count == 1 && ys(w.rysunki[0]!.strokes[0]).count == 1, "KR-01: dane = 1 kreska, odcinek poziomy (jedno y)")
spr(w.historia[0]!.count == 1 && w.czekaNaPodmiane == [0], "jeden wpis historii, strona czeka na podmianę")
// 2. echo płótna przed podmianą
w.canvasViewDrawingDidChange(n.plotno)
spr(w.historia[0]!.count == 1 && ys(w.rysunki[0]!.strokes[0]).count == 1, "KR-03 echo: bez wpisu historii, dane nadal odcinek")
// 3. podmiana poza pociągnięciem
petla()
spr(w.czekaNaPodmiane.isEmpty && ys(n.plotno.drawing.strokes[0]).count == 1, "r. 5: płótno ma odcinek, koniec czekania")
// 4. Pen
w.narzedzie = .pioro
n.plotno.drawing = PKDrawing(strokes: w.rysunki[0]!.strokes + [kreska(fala, .pen)]); w.canvasViewDrawingDidChange(n.plotno)
spr(ys(w.rysunki[0]!.strokes[1]).count > 1 && w.czekaNaPodmiane.isEmpty, "KR-02 / U12-W9: kreska Pen bez zmian")
// 5. dwie szybkie kreski zakreślacza (KR-07)
w.narzedzie = .zakreslacz
n.plotno.drawing = PKDrawing(strokes: w.rysunki[0]!.strokes + [krzywa]); w.canvasViewDrawingDidChange(n.plotno)
n.plotno.drawing = PKDrawing(strokes: n.plotno.drawing.strokes + [krzywa]); w.canvasViewDrawingDidChange(n.plotno)
let d = w.rysunki[0]!.strokes
spr(d.count == 4 && ys(d[2]).count == 1 && ys(d[3]).count == 1 && w.historia[0]!.count == 4, "KR-07: obie odcinkami, 4 wpisy historii (1 na kreskę)")
spr(d.filter { $0.ink.inkType == .marker }.count == 3, "liczba zakreśleń = 3 (ten sam ink .marker)")
// 6. krótka kreska (stuknięcie)
petla(); n.plotno.drawing = PKDrawing(strokes: d + [kreska([(50, 50), (55, 51)], .marker)]); w.canvasViewDrawingDidChange(n.plotno)
spr(w.rysunki[0]!.strokes.count == 5 && w.rysunki[0]!.strokes[4].path.count == 2, "krótka: bez zmian")
// 7. przegląd IM2 (P1): kreska B zakończona na płótnie, ale jeszcze niezatwierdzona w danych, gdy wykonuje się podmiana odcinkiem po kresce A
petla(); let przed = w.rysunki[0]!.strokes
n.plotno.drawing = PKDrawing(strokes: przed + [krzywa]); w.canvasViewDrawingDidChange(n.plotno)  // A: prostujIDopisz, czeka na podmianę
n.plotno.drawing = PKDrawing(strokes: n.plotno.drawing.strokes + [kreska(fala.map { ($0.0, $0.1 + 100) }, .marker)])  // B na płótnie, zdarzenie jeszcze nie przyszło
petla()
spr(n.plotno.drawing.strokes.count == przed.count + 2, "P-1215: podmiana nie nadpisuje płótna z niezatwierdzoną kreską B")
w.canvasViewDrawingDidChange(n.plotno); petla()  // zatwierdzenie B
spr(w.rysunki[0]!.strokes.count == przed.count + 2 && n.plotno.drawing.strokes.count == przed.count + 2 && w.czekaNaPodmiane.isEmpty && ys(n.plotno.drawing.strokes.last!).count == 1, "P-1215: po zatwierdzeniu B obie kreski odcinkami w danych i na płótnie")
print(bledy == 0 ? "wynik: 0 błędów" : "wynik: \(bledy) błędów"); exit(bledy == 0 ? 0 : 1)
