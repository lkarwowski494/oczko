import Foundation
// Atrapa minimalnego API PencilKit/CoreGraphics (sygnatury z dokumentacji Apple, iOS 14) — tylko do sprawdzenia typów fragmentu WidokWzoru.swift.
struct CGAffineTransform { var a = 1.0, b = 0.0, c = 0.0, d = 1.0, tx = 0.0, ty = 0.0; static let identity = CGAffineTransform() }
extension CGPoint { func applying(_ t: CGAffineTransform) -> CGPoint { self } }
struct PKInk { enum InkType { case pen, marker, pencil }; var inkType: InkType }
struct PKStrokePoint { var location: CGPoint; var timeOffset: TimeInterval; var size: CGSize; var opacity: CGFloat; var force: CGFloat; var azimuth: CGFloat; var altitude: CGFloat
  init(location: CGPoint, timeOffset: TimeInterval, size: CGSize, opacity: CGFloat, force: CGFloat, azimuth: CGFloat, altitude: CGFloat) { self.location = location; self.timeOffset = timeOffset; self.size = size; self.opacity = opacity; self.force = force; self.azimuth = azimuth; self.altitude = altitude } }
struct PKStrokePath: RandomAccessCollection { var p: [PKStrokePoint]; var creationDate: Date; var startIndex: Int { 0 }; var endIndex: Int { p.count }; subscript(i: Int) -> PKStrokePoint { p[i] }
  init(controlPoints: [PKStrokePoint], creationDate: Date) { p = controlPoints; self.creationDate = creationDate } }
class UIBezierPath {}
struct PKStroke { var ink: PKInk; var path: PKStrokePath; var transform: CGAffineTransform; var mask: UIBezierPath?; var renderBounds: CGRect { PKDrawing(strokes: [self]).bounds }
  init(ink: PKInk, path: PKStrokePath, transform: CGAffineTransform, mask: UIBezierPath?) { self.ink = ink; self.path = path; self.transform = transform; self.mask = mask } }
struct PKDrawing { var strokes: [PKStroke] = []; var bounds: CGRect { let p = strokes.flatMap { $0.path.map(\.location) }; guard let x0 = p.map(\.x).min(), let x1 = p.map(\.x).max(), let y0 = p.map(\.y).min(), let y1 = p.map(\.y).max() else { return .zero }; return CGRect(x: x0 - 9, y: y0 - 9, width: x1 - x0 + 18, height: y1 - y0 + 18) }; init() {}; init(strokes: [PKStroke]) { self.strokes = strokes } }
final class PKCanvasView { var tag = 0; var drawing = PKDrawing() }
final class NakladkaStrony { let plotno = PKCanvasView() }
enum NarzedzieWzoru { case brak, zakreslacz, pioro, gumka }
struct EventDispatcher { func callAsFunction(_ d: [String: Any]) {} }
enum PolitykaZapisuRysunku { enum Zdarzenie { case zmianaPlotna(trwaPociagniecie: Bool), cofniecie }; static func zapiszOdRazu(_ z: Zdarzenie) -> Bool { true } }
final class Widok {
  var zKodu = false; var rysunki: [Int: PKDrawing] = [:]; var historia: [Int: [PKDrawing]] = [:]; var nakladki: [Int: NakladkaStrony] = [:]
  var wUzyciu = Set<Int>(); var czekaNaPodmiane = Set<Int>(); var doOdswiezenia = Set<Int>(); var narzedzie: NarzedzieWzoru = .zakreslacz
  let onKreska = EventDispatcher()
  var diag = DiagnostykaKresek(); func zglosZakreslenia() {} // IM3 (KO-275): liczniki panelu E2E w fragmencie delegata
  func zglosRozjazd(_ s: String) {}
  func zaplanujZapis(_ s: Int, _ z: PolitykaZapisuRysunku.Zdarzenie) {}
  func zaplanujOdswiezenie(_ s: Int) {}
  func takieSame(_ a: PKDrawing, _ b: PKDrawing) -> Bool { a.strokes.count == b.strokes.count && a.bounds == b.bounds }
