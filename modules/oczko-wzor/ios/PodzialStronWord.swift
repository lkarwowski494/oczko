// FX5 (KO-265, PU-057, ZM-31): Word z wymuszonymi podziałami stron otwierał się jako „1 page” zamiast „3 pages” (scen. 119 krok 136, run 46211151209).
// Systemowa konwersja .docx → HTML w WKWebView oddaje wymuszony podział (`w:br w:type="page"`) jako znak U+000C w tekście, a `UIPrintPageRenderer`
// paginuje tylko wg wysokości, więc treść scala się na jednej stronie, a przed kolejnymi akapitami widać niedrukowalny znak. Treść nie ginie.
// Skrypt (wykonywany w widoku przed wydrukiem, tylko dla pliku Word) zamienia każdy taki znak na pusty element z `break-before:page`.
// Zwraca liczbę podziałów; 0 = dokument bez zmian. Ten sam tekst testuje Jest na DOM jsdom (tests/adaptery/podzial-stron-word.test.ts).
// Literał surowy (#"""): backslashe trafiają do JavaScriptCore bez zmian.
import Foundation

enum PodzialStronWord {
  static let skrypt = #"""
  (function () {
    var FF = '\u000c';
    var drzewo = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    var wezly = [];
    while (drzewo.nextNode()) { if (drzewo.currentNode.nodeValue.indexOf(FF) >= 0) { wezly.push(drzewo.currentNode); } }
    var ile = 0;
    wezly.forEach(function (w) {
      var czesci = w.nodeValue.split(FF);
      var rodzic = w.parentNode;
      rodzic.insertBefore(document.createTextNode(czesci[0]), w);
      for (var i = 1; i < czesci.length; i++) {
        var p = document.createElement('div');
        p.setAttribute('data-oczko-podzial', '');
        p.style.setProperty('break-before', 'page');
        p.style.setProperty('page-break-before', 'always');
        p.style.setProperty('height', '1px');
        rodzic.insertBefore(p, w);
        rodzic.insertBefore(document.createTextNode(czesci[i]), w);
        ile++;
      }
      rodzic.removeChild(w);
    });
    return ile;
  })()
  """#
}
