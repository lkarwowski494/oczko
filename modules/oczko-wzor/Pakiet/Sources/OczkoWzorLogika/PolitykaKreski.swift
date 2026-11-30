// U12 (ZM-33, ADR-0040 kontrakt 1, 4–7; P-1188): decyzja delegata płótna `canvasViewDrawingDidChange` jako czysta funkcja (wektory KR-01…KR-08,
// `docs/architektura/wektory-1-0-3.json`). Wejście: liczba kresek w danych strony (`rysunki[s]`) i na płótnie, czy ostatnia kreska płótna to nowa kreska
// zakreślacza (narzędzie „Zakreślacz”, `inkType == .marker`), czy strona czeka na podmianę płótna odcinkiem. Pen, gumka i cofnięcie → jak w 1.0.2.
public enum PolitykaKreski {
  public enum Akcja: String, Equatable, Sendable {
    /// płótno = dane + 1, nowa kreska zakreślacza: dane = poprzednie + prostowana ostatnia; płótno podmieniane poza pociągnięciem (KR-01, KR-07)
    case prostujIDopisz
    /// płótno = dane + 1, kreska Pen: dane = płótno jak dziś (KR-02)
    case dopisz
    /// płótno ma tyle kresek co dane, a strona czeka na podmianę: zdarzenie od krzywej kreski przed podmianą — bez historii, zapisu i zmiany danych (KR-03)
    case echo
    /// gumka, cofnięcie, inna zmiana: jak dziś (`takieSame` rozstrzyga echo przypisania) (KR-04, KR-06, KR-08)
    case zmiana
    /// ZA1: płótno > dane + 1 → dane = poprzednie + ostatnia (prostowana, gdy zakreślacza), naprawa płótna (KR-05)
    case rozjazd
  }

  public static func akcja(liczbaDanych: Int, liczbaPlotna: Int, nowaZakreslacza: Bool, czekaNaPodmiane: Bool) -> Akcja {
    if liczbaPlotna > liczbaDanych + 1 { return .rozjazd }
    if liczbaPlotna == liczbaDanych + 1 { return nowaZakreslacza ? .prostujIDopisz : .dopisz }
    if liczbaPlotna == liczbaDanych && czekaNaPodmiane { return .echo }
    return .zmiana
  }
}
