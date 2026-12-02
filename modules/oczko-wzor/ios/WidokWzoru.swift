// Widok wzoru (moduly.md „Kontrakt partii 6”, ADR-0011, ADR-0012; P-218 (1)–(3), Q2a; P-220 W5a, W6a): PDFView z płótnem PencilKit nad każdą
// stroną (`PDFPageOverlayViewProvider`, iOS 16+). Rysunki to osobna warstwa (PKDrawing na stronę w pliku z magazynu) — widok nigdy nie zapisuje
// do pliku PDF, bez OCR, bez wycinania i łączenia stron. Stan (strona, znacznik, rysunki, narzędzie, polityka) przychodzi z JS; widok rysuje
// i zgłasza zdarzenia. Kolory: zakreślacz = token `kolor.zakreslacz` (#F6E04A), pióro i znacznik = `kolor.wzor.znacznik` (#26282C) — design-spec.
import ExpoModulesCore
import PDFKit
import PencilKit
import UIKit
import UIKit.UIGestureRecognizerSubclass

struct Znacznik: Equatable {
  let strona: Int
  let y: Double        // ułamek wysokości strony od góry (0–1), układ strony bez /Rotate
  let wysokosc: Double // wysokość rzędu jako ułamek
  let pozaStrona: Bool
  let kierunek: Int    // 1 w dół, -1 w górę
  let etykieta: String // etykieta VoiceOver z `wzor.znacznik_a11y_*` (P-237 (2))
  let napis: String    // widoczny napis zakładki z JS: „Row 48 ↑” albo „Row 61 · page end” (design-spec, F-26)
  let przedSchematem: Bool
  let akcjaNastepnaStrona: String // nazwa akcji VoiceOver „Move to next page”; pusty = brak (nie ma następnej strony albo pas jest na stronie)
}

struct ChipNotatkiNatywny: Equatable {
  let id: String
  let strona: Int
  let y: Double        // góra rzędu, ułamek wysokości strony (jak znacznik)
  let wysokosc: Double
  let etykieta: String // „Row 6: ujmowanie…” albo „2 notes” (teksty z JS)
  let a11y: String
}

/// Chip o wyglądzie 28 pt z obszarem dotyku ≥ 44 pt (obszar dotyku rozszerzony o 8 pt z każdej strony).
final class ChipPrzycisk: UIButton {
  override func point(inside punkt: CGPoint, with zdarzenie: UIEvent?) -> Bool {
    bounds.insetBy(dx: -8, dy: -8).contains(punkt)
  }
}

private func kolor(_ hex: UInt32, alfa: CGFloat = 1) -> UIColor {
  UIColor(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255, blue: CGFloat(hex & 0xFF) / 255, alpha: alfa)
}
private let ZAKRESLACZ_ALFA: CGFloat = 0.45 // tokeny.json wzor.zakreslaczAlfa: tekst pod pasem ≥ 4,5:1 (04-studio-projektowe-001); test tests/dzianina/zakreslacz-kontrast.test.ts
private let KOLOR_ZAKRESLACZA = kolor(0xF6E04A, alfa: ZAKRESLACZ_ALFA) // tokeny.json kolor.zakreslacz
private let KOLOR_GRAFIT = kolor(0x26282C)      // tokeny.json kolor.wzor.znacznik

/// Wykrywa pierwsze dotknięcie rysikiem w dowolnym miejscu widoku (P-218 Q2a); nigdy nie rozpoznaje gestu, nie blokuje dotyków.
final class DetektorRysika: UIGestureRecognizer {
  var naRysik: (() -> Void)?
  override init(target: Any?, action: Selector?) {
    super.init(target: target, action: action)
    cancelsTouchesInView = false
    delaysTouchesBegan = false
    delaysTouchesEnded = false
  }
  override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) {
    if touches.contains(where: { $0.type == .pencil }) { naRysik?() }
    state = .failed
  }
}

/// Pas znacznika: dotyk tylko na zakładce i uchwycie wysokości (reszta pasa przepuszcza dotyk do strony, więc przewijanie i rysowanie działają); element „adjustable” dla VoiceOver.
final class PasZnacznika: UIView {
  var obszaryDotyku: [CGRect] = []
  var naKrok: ((Int) -> Void)?
  override func point(inside punkt: CGPoint, with zdarzenie: UIEvent?) -> Bool {
    obszaryDotyku.contains { $0.insetBy(dx: -8, dy: -8).contains(punkt) }
  }
  override func accessibilityIncrement() { naKrok?(1) }
  override func accessibilityDecrement() { naKrok?(-1) }
}

/// Nakładka strony: płótno PencilKit, znacznik rzędu (pas z dwiema grafitowymi krawędziami i zakładką z etykietą) i chipy notatek.
final class NakladkaStrony: UIView {
  let plotno = PKCanvasView()
  var strona = 0
  var naNotatke: ((String) -> Void)?
  var naZnacznik: ((Int, Double, Double) -> Void)?   // strona, góra, wysokość po przeciągnięciu pasa albo uchwytu
  var naKrokZnacznika: ((Int) -> Void)?              // VoiceOver: zwiększ/zmniejsz = o rząd
  var naNastepnaStrona: (() -> Void)?                // VoiceOver: „Move to next page”
  private var chipy: [(dane: ChipNotatkiNatywny, widok: ChipPrzycisk)] = []
  var notatki: [ChipNotatkiNatywny] = [] { didSet { przebudujChipy() } }
  let pas = PasZnacznika()
  private let gora = UIView(), dol = UIView(), zakladka = UILabel(), uchwyt = UIView()
  private let krawedzPrzerywana = CAShapeLayer()
  private var przeciaganie: (y: Double, wysokosc: Double)?    // wartości na żywo w trakcie gestu (ułamki strony)
  private var poczatekGestu: (y: Double, wysokosc: Double) = (0, 0)
  var znacznik: Znacznik? { didSet { setNeedsLayout() } }

  override init(frame: CGRect) {
    super.init(frame: frame)
    plotno.backgroundColor = .clear
    plotno.isOpaque = false
    plotno.isScrollEnabled = false
    addSubview(plotno)
    for k in [gora, dol] { k.backgroundColor = KOLOR_GRAFIT; pas.addSubview(k) }
    zakladka.backgroundColor = KOLOR_GRAFIT
    zakladka.textColor = .white
    zakladka.font = .systemFont(ofSize: 13, weight: .semibold)
    pas.addSubview(zakladka)
    zakladka.isUserInteractionEnabled = true
    zakladka.addGestureRecognizer(UIPanGestureRecognizer(target: self, action: #selector(przesunPas(_:))))
    uchwyt.backgroundColor = .white
    uchwyt.layer.borderColor = KOLOR_GRAFIT.cgColor
    uchwyt.layer.borderWidth = 2
    uchwyt.layer.cornerRadius = 10
    uchwyt.isUserInteractionEnabled = true
    uchwyt.addGestureRecognizer(UIPanGestureRecognizer(target: self, action: #selector(zmienWysokosc(_:))))
    pas.addSubview(uchwyt)
    krawedzPrzerywana.strokeColor = KOLOR_GRAFIT.cgColor
    krawedzPrzerywana.lineWidth = 2
    krawedzPrzerywana.lineDashPattern = [6, 4]
    krawedzPrzerywana.fillColor = nil
    pas.layer.addSublayer(krawedzPrzerywana)
    pas.isUserInteractionEnabled = true
    pas.isAccessibilityElement = true
    pas.accessibilityIdentifier = "wzor-znacznik"
    pas.accessibilityTraits = .adjustable
    pas.naKrok = { [weak self] k in self?.naKrokZnacznika?(k) }
    addSubview(pas)
  }

  /// Przeciągnięcie zakładki przesuwa pas w pionie (w obrębie strony); po puszczeniu JS zapisuje miejsce, rząd zostaje.
  @objc private func przesunPas(_ g: UIPanGestureRecognizer) {
    guard let z = znacznik, bounds.height > 0 else { return }
    if g.state == .began { poczatekGestu = (z.y, z.wysokosc) }
    let y = min(max(poczatekGestu.y + Double(g.translation(in: self).y / bounds.height), 0), 1 - z.wysokosc)
    przeciaganie = (y, z.wysokosc)
    setNeedsLayout()
    if g.state == .ended { przeciaganie = nil; naZnacznik?(strona, y, z.wysokosc) }
    if g.state == .cancelled || g.state == .failed { przeciaganie = nil; setNeedsLayout() }
  }
  /// Przeciągnięcie uchwytu na dolnej krawędzi ustala wysokość rzędu (`wysokosc_rzedu`).
  @objc private func zmienWysokosc(_ g: UIPanGestureRecognizer) {
    guard let z = znacznik, bounds.height > 0 else { return }
    if g.state == .began { poczatekGestu = (z.y, z.wysokosc) }
    let w = min(max(poczatekGestu.wysokosc + Double(g.translation(in: self).y / bounds.height), 0.005), min(0.2, 1 - z.y))
    przeciaganie = (z.y, w)
    setNeedsLayout()
    if g.state == .ended { przeciaganie = nil; naZnacznik?(strona, z.y, w) }
    if g.state == .cancelled || g.state == .failed { przeciaganie = nil; setNeedsLayout() }
  }
  required init?(coder: NSCoder) { fatalError("init(coder:)") }

  /// Chip notatki (P-330 2A): obrys i tekst grafit `#26282C` na białym środku (stałe kolory strony, 14,76:1), wizualnie 28 pt, obszar dotyku ≥ 44 pt.
  private func przebudujChipy() {
    for c in chipy { c.widok.removeFromSuperview() }
    chipy = notatki.map { n in
      let b = ChipPrzycisk(type: .custom)
      // Symbol SF `note.text` (iOS 14+, kontur; Aneks P2 poz. 2) zamiast glifu tekstowego; dekoracyjny — etykieta VoiceOver niżej bez zmian.
      b.setImage(UIImage(systemName: "note.text", withConfiguration: UIImage.SymbolConfiguration(pointSize: 14, weight: .semibold)), for: .normal)
      b.tintColor = KOLOR_GRAFIT
      b.imageEdgeInsets = UIEdgeInsets(top: 0, left: 0, bottom: 0, right: 4)
      b.titleEdgeInsets = UIEdgeInsets(top: 0, left: 4, bottom: 0, right: -4)
      b.setTitle(n.etykieta, for: .normal)
      b.setTitleColor(KOLOR_GRAFIT, for: .normal)
      b.titleLabel?.font = .systemFont(ofSize: 13, weight: .semibold)
      b.titleLabel?.lineBreakMode = .byTruncatingTail
      b.backgroundColor = .white
      b.layer.borderColor = KOLOR_GRAFIT.cgColor
      b.layer.borderWidth = 1.5
      b.layer.cornerRadius = 14
      b.contentEdgeInsets = UIEdgeInsets(top: 0, left: 8, bottom: 0, right: 12) // +4 pt: odstęp symbolu od tekstu (imageEdgeInsets/titleEdgeInsets)
      b.accessibilityLabel = n.a11y
      b.accessibilityTraits = .button
      b.accessibilityIdentifier = "wzor-notatka-chip"
      b.addAction(UIAction { [weak self] _ in self?.naNotatke?(n.id) }, for: .touchUpInside)
      addSubview(b)
      return (n, b)
    }
    setNeedsLayout()
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    plotno.frame = bounds
    for c in chipy {
      let w = min(max(c.widok.intrinsicContentSize.width, 28), bounds.width * 0.5)
      let srodek = (CGFloat(c.dane.y) + CGFloat(c.dane.wysokosc) / 2) * bounds.height
      c.widok.frame = CGRect(x: 4, y: srodek - 14, width: w, height: 28)
    }
    guard let z = znacznik else { pas.isHidden = true; return }
    pas.isHidden = false
    let h = bounds.height
    let gorny = CGFloat(min(max(przeciaganie?.y ?? z.y, 0), 1)) * h
    let wys = max(CGFloat(przeciaganie?.wysokosc ?? z.wysokosc) * h, 4)
    pas.frame = CGRect(x: 0, y: gorny, width: bounds.width, height: wys)
    gora.frame = CGRect(x: 0, y: 0, width: bounds.width, height: 2)
    dol.frame = CGRect(x: 0, y: wys - 2, width: bounds.width, height: 2)
    zakladka.text = " \(z.napis) "
    zakladka.sizeToFit()
    zakladka.frame.origin = CGPoint(x: 0, y: z.kierunek < 0 ? -zakladka.frame.height : wys)
    uchwyt.frame = CGRect(x: bounds.width - 36, y: wys - 10, width: 20, height: 20)
    pas.obszaryDotyku = [zakladka.frame, uchwyt.frame]
    // Koniec strony: krawędź od strony wyjścia (↑ góra, ↓ dół) przerywana (design-spec, `pozaStrona`).
    let y0: CGFloat = z.kierunek < 0 ? 1 : wys - 1
    let sciezka = UIBezierPath()
    sciezka.move(to: CGPoint(x: 0, y: y0))
    sciezka.addLine(to: CGPoint(x: bounds.width, y: y0))
    krawedzPrzerywana.path = sciezka.cgPath
    krawedzPrzerywana.isHidden = !z.pozaStrona
    gora.isHidden = z.pozaStrona && z.kierunek < 0
    dol.isHidden = z.pozaStrona && z.kierunek >= 0
    pas.accessibilityLabel = z.etykieta
    pas.accessibilityValue = z.napis
    pas.accessibilityCustomActions = z.akcjaNastepnaStrona.isEmpty ? [] : [UIAccessibilityCustomAction(name: z.akcjaNastepnaStrona) { [weak self] _ in self?.naNastepnaStrona?(); return true }]
  }
}

final class WidokWzoru: ExpoView, PDFPageOverlayViewProvider, PKCanvasViewDelegate, UIGestureRecognizerDelegate {
  let onRysunek = EventDispatcher()
  let onStukniecie = EventDispatcher()
  let onStrona = EventDispatcher()
  let onPowiekszenie = EventDispatcher()
  let onPierwszyRysik = EventDispatcher()
  let onZakreslenia = EventDispatcher()
  /// U13 (P-1205): diagnostyka skali dla panelu `e2e-wzor-skala` (JS rysuje go tylko w buildzie E2E); zachowanie widoku od niego nie zależy.
  let onSkala = EventDispatcher()
  /// U12 (P-1205): kierunek i wysokość obrysu ostatniej nowej kreski zakreślacza w danych dla panelu `e2e-wzor-ostatnia-kreska` (JS rysuje go tylko w buildzie E2E).
  let onKreska = EventDispatcher()
  let onNotatka = EventDispatcher()
  let onZnacznik = EventDispatcher()
  let onZnacznikKrok = EventDispatcher()
  let onNastepnaStrona = EventDispatcher()
  let onBladZapisu = EventDispatcher() // M1-084: zapis pliku rysunku się nie udał; dane czekają w kolejce (`oczekujace` = liczba stron)

  private let pdf = PDFView()
  private var plik = ""
  private var propsy = PropsyWzoru()                  // wzorId i katalog plików rysunków czekających na zapis w JS (odzyskiwane przy następnym otwarciu)
  private var wzorId: String { propsy.wzorId }
  private var nakladki: [Int: NakladkaStrony] = [:]   // strony wyświetlane
  private var rysunki: [Int: PKDrawing] = [:]         // bieżący rysunek każdej strony (wczytany albo narysowany)
  private var historia: [Int: [PKDrawing]] = [:]      // cofanie ostatniej kreski na stronie
  private var doZapisu = Set<Int>()
  private var doOdswiezenia = Set<Int>()               // 10-wydanie-019: strony, których płótno dostanie rysunek z danych (odswiezPlotna)
  private var wUzyciu = Set<Int>()                    // strony, na których trwa pociągnięcie (od canvasViewDidBeginUsingTool do ...End)
  private var czekaNaPodmiane = Set<Int>()            // U12 (ADR-0040 r. 5–6): płótno strony ma jeszcze krzywą kreskę zakreślacza, dane już odcinek
  private var diag = DiagnostykaKresek()               // IM3 (KO-275, PU-292): liczniki zdarzeń płótna i podmian dla panelu E2E; bez wpływu na dane
  /// M1-084 (DEC-31 a): rysunki czekające na zapis do pliku — wspólne dla widoków, więc nieudany zapis przy zamknięciu ekranu albo zmianie wzoru
  /// nie ginie z widokiem; następna próba (kreska, zmiana strony, tło, otwarcie wzoru) zapisuje je pod ich wzorId. Tylko wątek główny (UIView).
  private static let kolejka = KolejkaRysunkow()
  private var zegar: Timer?
  private var narzedzie: NarzedzieWzoru = .brak
  private var narzedzieRysika: NarzedzieWzoru = .pioro // wybierane przy pierwszym rysiku bez narzędzia: Pen, w oknie compact Highlighter (P-360)
  private var polityka: PolitykaPlotna = .wylaczone
  private var znacznik: Znacznik?
  private var notatki: [ChipNotatkiNatywny] = []
  private var cofnij: Int?
  /// ZA1 (PU-008, KO-244): rozjazd płótna z danymi (PencilKit zachowało kreskę, której `rysunki[s]` już nie ma). Licznik i opis ostatniego zdarzenia idą do JS w `onZakreslenia`
  /// (panel `e2e-wzor-rozjazdy` tylko w buildzie E2E); bez rozjazdu pola są 0 i puste, a zachowanie widoku się nie zmienia.
  private var rozjazdy = 0
  private var ostatniRozjazd = ""
  /// FX4 (KO-258): opis ostatniego zapisu pliku oczekującego („strona=0 zakreslenia=2”) — panel E2E pokazuje, co wylądowało na dysku przed zabiciem procesu.
  private var ostatniZapis = ""
  private var rysikZgloszony = false
  private var zKodu = false
  private var stronaDocelowa = 0
  private var oczekujacePowiekszenie: CGFloat?        // zapisane powiększenie czeka na układ widoku (dopasowanie systemu znane dopiero po layoucie)
  /// U13 (ZM-34, ADR-0041): decyzja skali czeka na pierwszy układ z dokumentem (`SkalaWzoru.poczatkowa`; nil = przed układem).
  private var czekaNaSkale = false
  /// U13 (ADR-0041 r. 2–4): skala z reguły „do szerokości” albo systemowa, bez gestu osoby — idzie za układem (obrót, okno, kolumna, obrót strony).
  /// Gest osoby (zgłoszone powiększenie) albo zapamiętana krotność > 1,01 kończą ten stan.
  private var skalaDomyslna = false
  private var domyslnaSzerokosc: Double?               // skala „do szerokości” ustawiona bez gestu; nie jest powiększeniem do zapisu (`krotnoscDoZapisu`)
  private var wejscieDomyslne: SkalaWzoru.Wejscie?     // wejście ostatniej decyzji domyślnej: przeliczenie tylko po jego zmianie (nie przy każdym propsie)
  private var trybSkali = ""                             // P-1205: ostatnia decyzja (systemowa | szerokosc | zapamietana | osoby) dla panelu E2E
  private var zapisSkali = "brak"                       // P-1205: ostatnie powiększenie zgłoszone do zapisu w tym dokumencie
  private var zegarPowiekszenia: Timer?
  private var ostatniePowiekszenie: Double = 1
  private let przytrzymanie = UILongPressGestureRecognizer()
  /// M1-131 (DEC-33 b): pojedyncze stuknięcie palcem w stronę — JS decyduje, czy stawia pas (bez znacznika albo przy otwartym pasku ustawień).
  private let stukniecie = UITapGestureRecognizer()

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    pdf.autoScales = true
    pdf.displayMode = .singlePageContinuous
    pdf.displayDirection = .vertical
    pdf.pageOverlayViewProvider = self
    pdf.isInMarkupMode = true // nakładki dostają dotyk (PDFKit iOS 16)
    addSubview(pdf)
    przytrzymanie.addTarget(self, action: #selector(przytrzymano(_:)))
    przytrzymanie.delegate = self
    pdf.addGestureRecognizer(przytrzymanie)
    stukniecie.numberOfTapsRequired = 1
    stukniecie.cancelsTouchesInView = false
    stukniecie.addTarget(self, action: #selector(stuknieto(_:)))
    stukniecie.delegate = self
    pdf.addGestureRecognizer(stukniecie)
    czekajNaPodwojneStukniecie()
    let rysik = DetektorRysika(target: nil, action: nil)
    rysik.delegate = self
    rysik.naRysik = { [weak self] in self?.pierwszyRysik() }
    addGestureRecognizer(rysik)
    NotificationCenter.default.addObserver(self, selector: #selector(zmianaStrony), name: .PDFViewPageChanged, object: pdf)
    NotificationCenter.default.addObserver(self, selector: #selector(zmianaPowiekszenia), name: .PDFViewScaleChanged, object: pdf)
    NotificationCenter.default.addObserver(self, selector: #selector(zapiszTeraz), name: UIApplication.willResignActiveNotification, object: nil)
    NotificationCenter.default.addObserver(self, selector: #selector(zapiszTeraz), name: UIApplication.didEnterBackgroundNotification, object: nil)
    NotificationCenter.default.addObserver(self, selector: #selector(zapiszTeraz), name: UIApplication.willTerminateNotification, object: nil) // FX4 (KO-258): zakończenie procesu z pierwszego planu; plik oczekujący odzyska JS (odzyskajRysunki)
  }
  deinit { NotificationCenter.default.removeObserver(self) }

  override func layoutSubviews() {
    super.layoutSubviews()
    pdf.frame = bounds
    if czekaNaSkale { zastosujPowiekszenie() } else { przeliczDomyslna() } // U13 r. 3: obrót, Split View, kolumna — bez gestu skala idzie za szerokością
  }
  override func willMove(toWindow w: UIWindow?) {
    super.willMove(toWindow: w)
    if w == nil { zapiszTeraz() } // zamknięcie ekranu wzoru; M1-084: porażka → onBladZapisu, rysunek zostaje w kolejce (wspólnej) do następnej próby
  }
  func gestureRecognizer(_ g: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith o: UIGestureRecognizer) -> Bool { true }
  /// M1-131: pierwszeństwo dotyku — chip notatki (UIControl), zakładka i uchwyt pasa (PasZnacznika) i rysik nie wyzwalają stuknięcia w stronę.
  func gestureRecognizer(_ g: UIGestureRecognizer, shouldReceive t: UITouch) -> Bool {
    guard g === stukniecie else { return true }
    if t.type == .pencil { return false }
    var v = t.view
    while let w = v, w !== pdf {
      if w is UIControl || w is PasZnacznika { return false }
      v = w.superview
    }
    return true
  }
  /// M1-131: systemowe podwójne stuknięcie PDFView (powiększenie) ma pierwszeństwo przed pojedynczym; PDFView może dodać rozpoznawacze po wczytaniu dokumentu, więc wołane też po zmianie dokumentu.
  private func czekajNaPodwojneStukniecie() {
    var kolejka: [UIView] = [pdf]
    while !kolejka.isEmpty {
      let v = kolejka.removeFirst()
      for r in v.gestureRecognizers ?? [] {
        if let tap = r as? UITapGestureRecognizer, tap !== stukniecie, tap.numberOfTapsRequired == 2 { stukniecie.require(toFail: tap) }
      }
      kolejka.append(contentsOf: v.subviews)
    }
  }

  // MARK: właściwości z JS

  /// Jeden prop zamiast plikPdf + rysunki (przegląd 2026-10-26): kolejność propsów w Expo nie jest określona, a zmiana wzoru musi
  /// najpierw zapisać kreski starego wzoru pod JEGO identyfikatorem, potem wczytać nowy plik, rysunki i obroty.
  func ustawDokument(wzorId nowy: String, plikPdf: String, rysunki r: [(Int, String)], obroty: [Int: Int], startStrona: Int, startPowiekszenie: Double) {
    if nowy != wzorId || plikPdf != plik {
      // M1-084: strony starego wzoru idą do kolejki pod jego wzorId (zdarzenia z dotychczasowym wzorId) i nie znikają przy nieudanym zapisie;
      // rysunki nowego wzoru, które czekają w kolejce, są nowsze niż pliki z JS, więc nakładane po wczytaniu.
      zatrzymajZegary()
      doKolejki()
      let (zKolejki, oproznijPo) = propsy.otworzWzor(nowy, kolejka: Self.kolejka) // M1-109: rysunki z kolejki przed jej zapisem
      plik = plikPdf
      nakladki = [:]; rysunki = [:]; historia = [:]; doZapisu = []; doOdswiezenia = []; wUzyciu = []; czekaNaPodmiane = []; diag = DiagnostykaKresek()
      rysikZgloszony = false
      pdf.document = PDFDocument(url: URL(fileURLWithPath: plikPdf))
      czekajNaPodwojneStukniecie() // M1-131: rozpoznawacze PDFView po wczytaniu dokumentu
      for (s, sciezka) in r {
        guard let d = try? Data(contentsOf: URL(fileURLWithPath: sciezka)), let rys = try? PKDrawing(data: d) else { continue }
        rysunki[s] = rys
      }
      for (s, d) in zKolejki { if let rys = try? PKDrawing(data: d) { rysunki[s] = rys } }
      if oproznijPo { oproznijKolejke() } // M1-109: katalog był wcześniej — zapis po wczytaniu, ekran pokazuje kreski odzyskane z kolejki
      stronaDocelowa = startStrona // zapisana pozycja (07-jakosc-006): strona przed pierwszym zdarzeniem onStrona, powiększenie po układzie
      oczekujacePowiekszenie = startPowiekszenie > 0 ? CGFloat(startPowiekszenie) : nil
      ostatniePowiekszenie = startPowiekszenie > 0 ? startPowiekszenie : 1
      czekaNaSkale = true; skalaDomyslna = false; domyslnaSzerokosc = nil; wejscieDomyslne = nil // U13: decyzja po obrotach stron (niżej) i po układzie
      trybSkali = ""; zapisSkali = "brak"
      pdf.autoScales = true
      przejdzDoStrony(stronaDocelowa)
      zmianaStrony()
      zglosZakreslenia()
    }
    // Obrót widoku strony (P-246 S3a): tylko w pamięci dokumentu, plik bez zmian (P-218 (2)).
    if let d = pdf.document {
      for i in 0..<d.pageCount { d.page(at: i)?.rotation = obroty[i] ?? 0 }
    }
    if czekaNaSkale { zastosujPowiekszenie() } else { przeliczDomyslna() } // U13: szerokość strony po obrocie (P-246); obrót strony bez gestu = nowa szerokość
  }
  func ustawKatalogRysunkow(_ k: String) {
    if propsy.ustawKatalog(k) { oproznijKolejke() } // M1-084, M1-109: zapis tylko, gdy dokument był wcześniej (PropsyWzoru)
  }
  func przejdzDoStrony(_ s: Int) {
    stronaDocelowa = s
    guard let d = pdf.document, s >= 0, s < d.pageCount, let p = d.page(at: s), pdf.currentPage != p else { return }
    pdf.go(to: p)
  }
  func ustawZnacznik(_ z: Znacznik?) {
    znacznik = z
    for (s, n) in nakladki { n.znacznik = z?.strona == s ? z : nil }
  }
  func ustawNotatki(_ n: [ChipNotatkiNatywny]) {
    notatki = n
    for (s, nak) in nakladki { nak.notatki = n.filter { $0.strona == s } }
  }
  func ustawNarzedzie(_ n: NarzedzieWzoru) {
    narzedzie = n
    for k in nakladki.values { zastosujNarzedzie(k.plotno) }
  }
  func ustawNarzedzieRysika(_ n: NarzedzieWzoru) { narzedzieRysika = n }
  func ustawPolityke(_ p: PolitykaPlotna) {
    polityka = p
    for k in nakladki.values { zastosujPolityke(k.plotno) }
    // Tryb zakreślacza palcem: jeden palec rysuje, dwa przewijają (design-spec W5a); poza nim przewija jeden palec.
    przewijanie()?.panGestureRecognizer.minimumNumberOfTouches = p == .dowolne ? 2 : 1
    przytrzymanie.isEnabled = p != .dowolne
    stukniecie.isEnabled = p != .dowolne
  }
  func cofnijDo(_ n: Int) {
    defer { cofnij = n }
    guard let poprzedni = cofnij, n != poprzedni, let s = biezacaStrona(), var h = historia[s], let rys = h.popLast() else { return }
    historia[s] = h
    rysunki[s] = rys
    if let k = nakladki[s] { zKodu = true; k.plotno.drawing = rys; zKodu = false; czekaNaPodmiane.remove(s) } // U12: płótno ma już dane
    zaplanujZapis(s, .cofniecie)
    sprawdzPlotnoPoCofnieciu(s, proba: 0)
  }
  /// ZA1 (PU-008): w następnym obiegu pętli płótno cofniętej strony ma mieć tyle kresek co dane. Rozjazd (płótno zachowało cofniętą kreskę) → zdarzenie diagnostyczne
  /// i ponowne przypisanie `rysunki[s]` płótnu, żeby następne pociągnięcie nie wróciło do danych razem z cofniętą kreską. Zgodność: nic się nie zmienia. Strona w użyciu
  /// (trwa pociągnięcie) czeka krótko; po kilku próbach rezygnuje (kolejne pociągnięcie łapie `canvasViewDrawingDidChange`).
  private func sprawdzPlotnoPoCofnieciu(_ s: Int, proba: Int) {
    DispatchQueue.main.asyncAfter(deadline: .now() + (proba == 0 ? 0 : 0.2)) { [weak self] in
      guard let self = self, let k = self.nakladki[s], let r = self.rysunki[s] else { return }
      if self.wUzyciu.contains(s) { if proba < 5 { self.sprawdzPlotnoPoCofnieciu(s, proba: proba + 1) }; return }
      if k.plotno.drawing.strokes.count != r.strokes.count {
        self.zglosRozjazd("cofniecie strona=\(s) platno=\(k.plotno.drawing.strokes.count) dane=\(r.strokes.count)")
        self.zKodu = true
        k.plotno.drawing = r
        self.zKodu = false
      }
    }
  }
  private func zglosRozjazd(_ opis: String) {
    rozjazdy += 1
    ostatniRozjazd = opis
    zglosZakreslenia()
  }

  // MARK: nakładki stron

  func pdfView(_ v: PDFView, overlayViewFor page: PDFPage) -> UIView? {
    guard let s = v.document?.index(for: page) else { return nil }
    if let n = nakladki[s] { return n }
    let n = NakladkaStrony()
    n.plotno.tag = s
    n.plotno.delegate = self
    zKodu = true
    n.plotno.drawing = rysunki[s] ?? PKDrawing()
    zKodu = false
    zastosujNarzedzie(n.plotno)
    zastosujPolityke(n.plotno)
    n.znacznik = znacznik?.strona == s ? znacznik : nil
    n.strona = s
    n.naNotatke = { [weak self] id in self?.onNotatka(["id": id]) }
    n.naZnacznik = { [weak self] strona, y, wysokosc in self?.onZnacznik(["wzorId": self?.wzorId ?? "", "strona": strona, "y": y, "wysokosc": wysokosc]) }
    n.naKrokZnacznika = { [weak self] delta in self?.onZnacznikKrok(["wzorId": self?.wzorId ?? "", "delta": delta]) }
    n.naNastepnaStrona = { [weak self] in self?.onNastepnaStrona([:]) }
    n.notatki = notatki.filter { $0.strona == s }
    nakladki[s] = n
    return n
  }
  func pdfView(_ v: PDFView, willEndDisplayingOverlayView o: UIView, for page: PDFPage) {
    guard let s = v.document?.index(for: page), let n = o as? NakladkaStrony else { return }
    if !czekaNaPodmiane.contains(s) { rysunki[s] = n.plotno.drawing } // U12 (ADR-0040 r. 4): płótno z krzywą kreską przed podmianą nie nadpisuje odcinka w danych
    nakladki[s] = nil
    wUzyciu.remove(s); doOdswiezenia.remove(s); czekaNaPodmiane.remove(s) // 019: przerwane pociągnięcie nie blokuje odświeżania strony po powrocie (przegląd AO, P1)
  }

  private func zastosujNarzedzie(_ c: PKCanvasView) {
    switch narzedzie {
    case .zakreslacz, .brak: c.tool = PKInkingTool(.marker, color: KOLOR_ZAKRESLACZA, width: 18)
    case .pioro: c.tool = PKInkingTool(.pen, color: KOLOR_GRAFIT, width: 2)
    case .gumka: c.tool = PKEraserTool(.vector)
    }
  }
  private func zastosujPolityke(_ c: PKCanvasView) {
    let u = ustawieniePlotna(polityka)
    c.isUserInteractionEnabled = u.interakcja
    c.drawingPolicy = u.tylkoRysik ? .pencilOnly : .anyInput
  }

  // MARK: rysunki

  func canvasViewDrawingDidChange(_ c: PKCanvasView) {
    guard !zKodu else { return }
    let s = c.tag
    if let poprzedni = rysunki[s], takieSame(poprzedni, c.drawing) { diag.zdarzenie(nil); return } // 019: echo przypisania z odswiezPlotna — bez wpisu w historii i bez pętli
    // ZA1 (PU-008): jedno zdarzenie zmiany niesie najwyżej jedną nową kreskę. Więcej = płótno trzyma kreskę, której dane już nie mają (cofnięta); dane dostają stare kreski
    // + ostatnią (nową), a płótno to samo przypisanie, więc licznik i ekran zostają zgodne z danymi.
    let poprzednie = rysunki[s] ?? PKDrawing()
    // U12 (ZM-33, ADR-0040 kontrakt 1, 4–7; wektory KR): nowa kreska zakreślacza trafia do danych jako odcinek w tym samym zdarzeniu (jeden wpis historii, ten sam `ink`).
    let ostatnia = c.drawing.strokes.last
    let akcja = PolitykaKreski.akcja(liczbaDanych: poprzednie.strokes.count, liczbaPlotna: c.drawing.strokes.count,
                                     nowaZakreslacza: narzedzie == .zakreslacz && ostatnia?.ink.inkType == .marker, czekaNaPodmiane: czekaNaPodmiane.contains(s))
    diag.zdarzenie(akcja)
    if akcja == .echo { zglosZakreslenia(); return } // r. 6: płótno z krzywą kreską przed podmianą — bez historii, zapisu i zmiany danych (IM3: tylko zgłoszenie liczników)
    historia[s, default: []].append(poprzednie)
    switch (akcja, ostatnia) {
    case (.rozjazd, let ostatnia?):
      zglosRozjazd("zmiana strona=\(s) platno=\(c.drawing.strokes.count) dane=\(poprzednie.strokes.count)")
      rysunki[s] = PKDrawing(strokes: poprzednie.strokes + [narzedzie == .zakreslacz && ostatnia.ink.inkType == .marker ? prostaKreska(ostatnia) : ostatnia])
      naprawPlotna(s, proba: 0)
    case (.prostujIDopisz, let ostatnia?):
      let prosta = prostaKreska(ostatnia)
      rysunki[s] = PKDrawing(strokes: poprzednie.strokes + [prosta]) // r. 4: zawsze z `poprzednie`, nigdy z c.drawing (r. 7: szybka następna kreska)
      czekaNaPodmiane.insert(s)
      naprawPlotna(s, proba: 0, tylkoRownaLiczba: true) // r. 5: płótno dostaje odcinek poza pociągnięciem
    default:
      rysunki[s] = c.drawing
    }
    zaplanujZapis(s, .zmianaPlotna(trwaPociagniecie: wUzyciu.contains(s)))
    zaplanujOdswiezenie(s)
  }
  /// ZA1: płótno strony dostaje `rysunki[s]` po rozjeździe wykrytym w `canvasViewDrawingDidChange` — poza pociągnięciem, w następnym obiegu pętli.
  /// U12 (ADR-0040 r. 5): ta sama droga podmienia krzywą kreskę zakreślacza odcinkiem z danych; po podmianie strona przestaje czekać (koniec reguły echa).
  /// Gdy pociągnięcie trwa dłużej niż próby, podmianę ponawia koniec narzędzia albo następna kreska (r. 7).
  /// `tylkoRownaLiczba` (U12, P-1215, przegląd IM2 P1 — jak P0 przeglądu AO w `odswiezPlotna`): płótno z kreską nowszą niż dane (zakończoną, jeszcze niezatwierdzoną)
  /// nie jest nadpisywane; podmianę zaplanuje zdarzenie jej zatwierdzenia („dane + 1” → `prostujIDopisz`). Rozjazd ZA1 (płótno > dane + 1) bez strażnika, jak dziś.
  private func naprawPlotna(_ s: Int, proba: Int, tylkoRownaLiczba: Bool = false) {
    DispatchQueue.main.asyncAfter(deadline: .now() + (proba == 0 ? 0 : 0.2)) { [weak self] in
      guard let self = self, let k = self.nakladki[s], let r = self.rysunki[s] else { return }
      if self.wUzyciu.contains(s) { if proba < 5 { self.naprawPlotna(s, proba: proba + 1, tylkoRownaLiczba: tylkoRownaLiczba) }; return }
      if tylkoRownaLiczba && k.plotno.drawing.strokes.count != r.strokes.count { self.diag.podmiana(plotno: k.plotno.drawing.strokes.count, dane: r.strokes.count, wykonana: false); self.zglosZakreslenia(); return }
      let plotno = k.plotno.drawing.strokes.count
      self.zKodu = true
      k.plotno.drawing = r
      self.zKodu = false
      self.czekaNaPodmiane.remove(s)
      self.diag.podmiana(plotno: plotno, dane: r.strokes.count, wykonana: true); self.zglosZakreslenia() // IM3: panel E2E „diag” (liczba kresek przed podmianą)
    }
  }
  /// U12 (ZM-33, ADR-0040 kontrakt 2–3; reguła 04 P-1194): kreska zakreślacza → odcinek z `ProstowanieKreski` albo ta sama kreska (krótka, nieprosta).
  /// Punkty w układzie płótna (położenie po `transform`), g = mediana `size.width`; nowa kreska: ten sam `ink` (kolor, 18 pt, `.marker` — liczba zakreśleń bez zmian),
  /// `creationDate` oryginału, atrybuty punktu o medianie grubości, `timeOffset` = t × czas ostatniego punktu. Zgłasza kierunek do panelu E2E (P-1205).
  private func prostaKreska(_ k: PKStroke) -> PKStroke {
    let punkty = Array(k.path)
    let wzor = punkty.sorted { $0.size.width < $1.size.width }.dropFirst(punkty.count / 2).first
    var wynik = k, kierunek = "bez_zmian"
    if let wzor = wzor,
       case .odcinek(let kier, let kontrolne) = ProstowanieKreski.prostuj(punkty.map { ProstowanieKreski.Punkt(x: Double($0.location.applying(k.transform).x), y: Double($0.location.applying(k.transform).y)) },
                                                                          g: Double(wzor.size.width), StaleWzoru.prostowanie) {
      let czas = punkty.last?.timeOffset ?? 0
      let nowe = kontrolne.map {
        PKStrokePoint(location: CGPoint(x: $0.x, y: $0.y), timeOffset: czas * $0.t, size: wzor.size, opacity: wzor.opacity, force: wzor.force, azimuth: wzor.azimuth, altitude: wzor.altitude)
      }
      wynik = PKStroke(ink: k.ink, path: PKStrokePath(controlPoints: nowe, creationDate: k.path.creationDate), transform: .identity, mask: nil)
      kierunek = kier.rawValue
    }
    var zdarzenie: [String: Any] = ["kierunek": kierunek, "wysokosc": Double(wynik.renderBounds.height), "oryg": Double(k.renderBounds.height)]
    if let wzor = wzor { zdarzenie["g"] = Double(wzor.size.width); zdarzenie["h"] = Double(wzor.size.height); zdarzenie["op"] = Double(wzor.opacity) } // IM3: „wysokosc=8” (PU-292)
    onKreska(zdarzenie)
    return wynik
  }
  /// 10-wydanie-019 (AO, P-748): pociągnięcie narysowane na płótnie z rysunkiem wczytanym z pliku trafiało do danych (licznik rósł), ale nie było
  /// widoczne do ponownego otwarcia wzoru (zrzuty-sklepu 43035080611, 43090241469; na pustym płótnie widoczne — Jakość · iOS 42899408194, scen. 47).
  /// Rysunek przypisany kodem wyświetla się zawsze, więc po zmianie użytkownika wyświetlane płótno strony dostaje rysunek z danych — w następnym
  /// obiegu pętli i nie w trakcie pociągnięcia (rysik pisze kreski szybko po sobie). Kreski, cofanie i zapis bez zmian: `rysunki[s]` jest już aktualny.
  private func zaplanujOdswiezenie(_ s: Int) {
    doOdswiezenia.insert(s)
    DispatchQueue.main.async { [weak self] in self?.odswiezPlotna() }
  }
  private func odswiezPlotna() {
    for s in doOdswiezenia where !wUzyciu.contains(s) {
      doOdswiezenia.remove(s)
      // Tylko gdy płótno ma te same kreski co dane: kreska jeszcze niezatwierdzona w danych nigdy nie zostaje nadpisana starszym rysunkiem (przegląd AO, P0).
      guard let k = nakladki[s], let r = rysunki[s], takieSame(k.plotno.drawing, r) else { continue }
      zKodu = true
      k.plotno.drawing = r
      zKodu = false
    }
  }
  /// Te same kreski: pióro i zakreślacz dodają kreskę, gumka wektorowa usuwa całe kreski, więc zmiana użytkownika zmienia liczbę kresek albo ich obrys.
  private func takieSame(_ a: PKDrawing, _ b: PKDrawing) -> Bool {
    a.strokes.count == b.strokes.count && a.bounds == b.bounds
  }
  func canvasViewDidBeginUsingTool(_ c: PKCanvasView) {
    wUzyciu.insert(c.tag)
    diag.poczatekNarzedzia() // IM3: zgłaszany na końcu narzędzia, nie w trakcie pociągnięcia
  }
  func canvasViewDidEndUsingTool(_ c: PKCanvasView) {
    wUzyciu.remove(c.tag)
    // Koniec narzędzia może przyjść przed zatwierdzeniem kreski w c.drawing: planuje tylko stronę, która już czeka (zmiana jest w danych).
    if doOdswiezenia.contains(c.tag) { zaplanujOdswiezenie(c.tag) }
    if czekaNaPodmiane.contains(c.tag) { naprawPlotna(c.tag, proba: 0, tylkoRownaLiczba: true) } // U12 (ADR-0040 r. 5): podmiana, której próby minęły w trakcie pociągnięcia
    if PolitykaZapisuRysunku.zapiszOdRazu(.koniecNarzedzia(czekaNaZapis: doZapisu.contains(c.tag))) { zapiszWNastepnymObiegu() } // FX4: pociągnięcie zakończone → zapis bez czekania na zegar
    diag.koniecNarzedzia(); zglosZakreslenia() // IM3 (PU-292): czy dotyk XCUI w ogóle był pociągnięciem PencilKit (b/k), także gdy kreska nie doszła do delegata
  }
  /// FX4 (KO-258, PU-008): zegar `RYSUNEK_ZAPIS_MS` zostaje górnym limitem; kreska zatwierdzona poza pociągnięciem i cofnięcie zapisują się od razu (`PolitykaZapisuRysunku`),
  /// bo zabicie procesu zaraz po kresce (SIGKILL, bez powiadomienia o tle) gubiło ostatnią sekundę — po restarcie 1 zakreślenie zamiast 2.
  private func zaplanujZapis(_ s: Int, _ zdarzenie: PolitykaZapisuRysunku.Zdarzenie) {
    doZapisu.insert(s)
    zglosZakreslenia()
    zegar?.invalidate()
    zegar = Timer.scheduledTimer(withTimeInterval: Double(StaleWzoru.rysunekZapisMs) / 1000, repeats: false) { [weak self] _ in self?.zapiszTeraz() }
    if PolitykaZapisuRysunku.zapiszOdRazu(zdarzenie) { zapiszWNastepnymObiegu() }
  }
  /// Poza delegatem płótna (PencilKit kończy zatwierdzanie kreski przed następnym obiegiem pętli).
  private func zapiszWNastepnymObiegu() {
    DispatchQueue.main.async { [weak self] in self?.zapiszTeraz() }
  }
  /// Rysunki zmienionych stron do plików w katalogu oczekujących → `onRysunek` (JS: zapiszRysunek, ADR-0012). Nazwa pliku niesie wzorId
  /// i stronę, więc plik zapisany przy zamykaniu ekranu (zdarzenie bez odbiorcy) JS odzyska przy następnym otwarciu (przegląd 2026-10-26).
  /// M1-084: nieudany zapis zostawia rysunek w kolejce i wysyła `onBladZapisu` (JS: alert, ostrzeżenie przed wyjściem z ekranu).
  @objc func zapiszTeraz() { zapiszNaZadanie() }
  /// M1-112 (08-programista-515): zapis bez czekania na zegar `RYSUNEK_ZAPIS_MS` — funkcja widoku `zapiszRysunki` („Wstecz” w JS pyta, gdy wynik > 0).
  /// Zwraca liczbę rysunków stron wciąż tylko w pamięci (kolejka) po tej próbie.
  @discardableResult func zapiszNaZadanie() -> Int {
    zatrzymajZegary()
    doKolejki()
    return oproznijKolejke()
  }
  private func zatrzymajZegary() {
    if zegarPowiekszenia != nil { zegarPowiekszenia?.invalidate(); zglosPowiekszenie() } // tło albo zamknięcie: nie gub powiększenia czekającego na opóźnienie
    zegar?.invalidate()
    zegar = nil
  }
  /// Strony zmienione od ostatniej próby → kolejka (cały rysunek strony; nowszy zastępuje starszy).
  private func doKolejki() {
    guard !wzorId.isEmpty else { return }
    for s in doZapisu.sorted() { Self.kolejka.dodaj(wzorId: wzorId, strona: s, dane: (rysunki[s] ?? PKDrawing()).dataRepresentation()) }
    doZapisu = []
  }
  @discardableResult private func oproznijKolejke() -> Int {
    guard Self.kolejka.liczba > 0 else { return 0 }
    let w = Self.kolejka.zapisz(propsy: propsy) { k, klucz, dane in // M1-109: przed nałożeniem obu propsów bez próby, dane czekają w kolejce
      try FileManager.default.createDirectory(at: k, withIntermediateDirectories: true)
      let u = k.appendingPathComponent("\(klucz.wzorId)__\(klucz.strona)__\(UUID().uuidString).pkdrawing")
      try dane.write(to: u, options: .atomic)
      let zakreslen = (try? PKDrawing(data: dane))?.strokes.filter { $0.ink.inkType == .marker }.count ?? -1
      self.ostatniZapis = "strona=\(klucz.strona) zakreslenia=\(zakreslen)"
      return u.path
    }
    for z in w.zapisane { onRysunek(["wzorId": z.wzorId, "strona": z.strona, "plikTymczasowy": z.sciezka, "oczekujace": w.oczekujace]) }
    if !w.nieudane.isEmpty { onBladZapisu(["wzorId": wzorId, "oczekujace": w.oczekujace]) }
    return w.oczekujace
  }
  private func zglosZakreslenia() {
    let n = rysunki.values.reduce(0) { $0 + $1.strokes.filter { $0.ink.inkType == .marker }.count }
    onZakreslenia(["liczba": n, "rozjazdy": rozjazdy, "ostatni": ostatniRozjazd, "zapisane": ostatniZapis, "diag": diag.opis])
  }

  // MARK: gesty i strony

  private func pierwszyRysik() {
    guard !rysikZgloszony else { return }
    rysikZgloszony = true
    // P-327 (a), 07-jakosc-026: bez wybranego narzędzia pierwsze dotknięcie rysikiem wybiera Pen (w oknie compact Highlighter, P-360; narzędzie ustawia JS propem narzedzieRysika),
    // a płótno przechodzi na pencilOnly od razu (nie czeka na JS), więc pierwsze pociągnięcie pisze.
    if narzedzie == .brak { ustawNarzedzie(narzedzieRysika) }
    ustawPolityke(.tylkoRysik)
    onPierwszyRysik([:])
  }
  @objc private func przytrzymano(_ g: UILongPressGestureRecognizer) {
    guard g.state == .began else { return }
    zglosDotyk(g.location(in: pdf), rodzaj: "przytrzymanie")
  }
  @objc private func stuknieto(_ g: UITapGestureRecognizer) {
    guard g.state == .ended else { return }
    zglosDotyk(g.location(in: pdf), rodzaj: "stukniecie")
  }
  /// Miejsce dotyku na stronie → `onStukniecie` (y = ułamek wysokości strony od góry); rodzaj: "stukniecie" albo "przytrzymanie" (M1-131).
  private func zglosDotyk(_ p: CGPoint, rodzaj: String) {
    guard let d = pdf.document else { return }
    guard let strona = pdf.page(for: p, nearest: true) else { return }
    let wStronie = pdf.convert(p, to: strona)
    let ramka = strona.bounds(for: pdf.displayBox) // ramka wyświetlana (cropBox), jak nakładka i znacznik (przegląd 2026-10-26)
    guard ramka.height > 0 else { return }
    let y = min(max((ramka.maxY - wStronie.y) / ramka.height, 0), 1) // PDF: początek układu na dole strony
    onStukniecie(["wzorId": wzorId, "strona": d.index(for: strona), "y": y, "rodzaj": rodzaj])
  }
  /// Skala przy otwarciu (U13, ZM-34, ADR-0041 r. 1–2; P-1190): zapamiętana krotność > 1,01 liczy się od `scaleFactorForSizeToFit` — dopasowania CAŁEJ strony
  /// (na iPadzie poziomo to cała strona, nie szerokość: sygnał 26; poprawka komentarza 1.0.2), ≤ 1,01 = brak; bez zapamiętanej strona wypełnia szerokość obszaru
  /// (bounds − rama 2 × 12 pt, `StaleWzoru.marginesWzoruPt`), gdy to więcej niż dopasowanie systemu, inaczej `autoScales` jak dziś. Czeka na układ (dopasowanie = 0 przed layoutem).
  private func zastosujPowiekszenie() {
    guard czekaNaSkale, let w = wejscieSkali(strona: stronaDocelowa, zapamietana: oczekujacePowiekszenie.map { Double($0) }),
          let decyzja = SkalaWzoru.poczatkowa(w) else { return }
    czekaNaSkale = false
    oczekujacePowiekszenie = nil
    var bezZapamietanej = w
    bezZapamietanej.zapamietana = nil
    if case .zapamietana = decyzja { skalaDomyslna = false; wejscieDomyslne = nil } else { skalaDomyslna = true; wejscieDomyslne = bezZapamietanej }
    ustawSkale(decyzja, strona: stronaDocelowa)
  }
  /// U13 r. 3 (04 reguła 5): bez gestu osoby skala idzie za szerokością obszaru i strony; tylko gdy wejście się zmieniło (inaczej propsy przewijałyby na górę strony).
  private func przeliczDomyslna() {
    guard skalaDomyslna, let s = biezacaStrona(), let w = wejscieSkali(strona: s, zapamietana: nil), w != wejscieDomyslne, let decyzja = SkalaWzoru.poczatkowa(w) else { return }
    wejscieDomyslne = w
    ustawSkale(decyzja, strona: s)
  }
  private func ustawSkale(_ d: SkalaWzoru.Decyzja, strona: Int) {
    switch d {
    case .systemowa:
      domyslnaSzerokosc = nil
      if !pdf.autoScales { pdf.autoScales = true }
    case .szerokosc(let s):
      domyslnaSzerokosc = s
      pdf.autoScales = false
      pdf.scaleFactor = CGFloat(s)
      naGoreStrony(strona) // 04 reguła 3: góra strony przy górnej krawędzi obszaru
    case .zapamietana(let s):
      domyslnaSzerokosc = nil
      pdf.autoScales = false
      pdf.scaleFactor = CGFloat(s)
      przejdzDoStrony(strona) // zmiana skali przesuwa widok: wróć na zapisaną stronę (jak 1.0.2)
    }
    switch d { case .systemowa: trybSkali = "systemowa"; case .szerokosc: trybSkali = "szerokosc"; case .zapamietana: trybSkali = "zapamietana" }
    zglosSkale()
  }
  /// P-1205: stan skali dla panelu E2E — szerokość wyświetlanej strony na ekranie (pt) i obszaru bez ramy; odczyt PDFKit niewidoczny dla XCUI.
  private func zglosSkale() {
    guard !trybSkali.isEmpty, let w = wejscieSkali(strona: biezacaStrona() ?? stronaDocelowa, zapamietana: nil) else { return }
    onSkala(["tryb": trybSkali, "szerStrony": w.stronaSzerokosc * Double(pdf.scaleFactor), "szerObszaru": w.obszarSzerokosc - w.marginesPoziomy, "zapis": zapisSkali])
  }
  /// Wejście funkcji skali; nil bez dokumentu albo strony. Szerokość strony po obrocie (90/270 = wysokość ramki wyświetlanej).
  private func wejscieSkali(strona s: Int, zapamietana: Double?) -> SkalaWzoru.Wejscie? {
    guard let d = pdf.document, d.pageCount > 0, let p = d.page(at: min(max(s, 0), d.pageCount - 1)) else { return nil }
    let r = p.bounds(for: pdf.displayBox)
    let szer = abs(p.rotation) % 180 == 90 ? r.height : r.width
    return SkalaWzoru.Wejscie(obszarSzerokosc: Double(bounds.width), marginesPoziomy: Double(StaleWzoru.marginesWzoruPt), stronaSzerokosc: Double(szer),
                              dopasowanieSystemu: Double(pdf.scaleFactorForSizeToFit), zapamietana: zapamietana, minSkala: Double(pdf.minScaleFactor), maxSkala: Double(pdf.maxScaleFactor))
  }
  /// Jak `przejdzDoStrony`, ale także na bieżącej stronie: po zmianie skali góra strony wraca do górnej krawędzi.
  private func naGoreStrony(_ s: Int) {
    stronaDocelowa = s
    guard let d = pdf.document, s >= 0, s < d.pageCount, let p = d.page(at: s) else { return }
    pdf.go(to: p)
  }
  /// Zmiana powiększenia (szczypanie albo układ) zgłaszana do JS z opóźnieniem; krotność dopasowania systemu, więc obrót i inny rozmiar okna nie psują zapisu.
  @objc private func zmianaPowiekszenia() {
    guard pdf.document != nil, !czekaNaSkale else { return }
    zegarPowiekszenia?.invalidate()
    zegarPowiekszenia = Timer.scheduledTimer(withTimeInterval: 0.4, repeats: false) { [weak self] _ in self?.zglosPowiekszenie() }
  }
  private func zglosPowiekszenie() {
    zegarPowiekszenia = nil
    defer { zglosSkale() } // P-1205: panel E2E po ustaleniu skali (także autoScales przeliczone przez PDFKit)
    let dopasowanie = pdf.scaleFactorForSizeToFit
    guard !wzorId.isEmpty, dopasowanie > 0 else { return }
    // U13 r. 4: skala „do szerokości” ustawiona bez gestu (układ, obrót) nie jest powiększeniem — nic nie trafia do `ostatnie_miejsce`.
    guard let krotnosc = pdf.autoScales ? 1.0
            : SkalaWzoru.krotnoscDoZapisu(skala: Double(pdf.scaleFactor), dopasowanieSystemu: Double(dopasowanie), domyslnaSzerokosc: skalaDomyslna ? domyslnaSzerokosc : nil),
          krotnosc > 0, abs(krotnosc - ostatniePowiekszenie) > 0.005 else { return }
    if !pdf.autoScales { skalaDomyslna = false; domyslnaSzerokosc = nil; wejscieDomyslne = nil; trybSkali = "osoby" } // gest osoby: od teraz jej skala (zapamiętana jak dziś)
    ostatniePowiekszenie = krotnosc
    zapisSkali = String(format: "%.3f", krotnosc)
    onPowiekszenie(["wzorId": wzorId, "powiekszenie": krotnosc])
  }
  @objc private func zmianaStrony() {
    guard let d = pdf.document, let s = biezacaStrona() else { return }
    if !doZapisu.isEmpty || Self.kolejka.liczba > 0 { zapiszTeraz() } // zmiana strony = zapis (kontrakt); M1-084: także ponowienie nieudanego
    onStrona(["strona": s, "stron": d.pageCount])
  }
  private func biezacaStrona() -> Int? {
    guard let d = pdf.document, let p = pdf.currentPage else { return nil }
    return d.index(for: p)
  }
  private func przewijanie() -> UIScrollView? {
    var kolejka: [UIView] = [pdf]
    while !kolejka.isEmpty {
      let v = kolejka.removeFirst()
      if let s = v as? UIScrollView { return s }
      kolejka.append(contentsOf: v.subviews)
    }
    return nil
  }
}
