// AR2: kontrola wektorów CE i KR (docs/architektura/wektory-1-0-3.json) na prototypach referencyjnych + mutanty. Użycie: node docs/architektura/eksperymenty/1-0-3/sprawdz.mjs → kod 0.
import { readFileSync } from 'node:fs';
const W = JSON.parse(readFileSync('docs/architektura/wektory-1-0-3.json', 'utf8'));

/** U8-A (ADR-0039): porównanie wartości z celem; cel tylko dla licznika oczek. */
export function stanCelu(rodzaj, wartosc, cel) {
  if (rodzaj !== 'oczka' || cel === null) return { stan: 'brak' };
  if (wartosc < cel) return { stan: 'ponizej', roznica: cel - wartosc };
  if (wartosc > cel) return { stan: 'powyzej', roznica: wartosc - cel };
  return { stan: 'rowny', roznica: 0 };
}
/** U12 (ADR-0040): decyzja zdarzenia płótna. */
export function akcja(d, p, nowaZakreslacza, czeka) {
  if (p > d + 1) return 'rozjazd';
  if (p === d + 1) return nowaZakreslacza ? 'prostujIDopisz' : 'dopisz';
  if (p === d && czeka) return 'echo';
  return 'zmiana';
}
const zgodne = (f) => W.CE.every((w) => JSON.stringify(f(w.rodzaj, w.wartosc, w.cel)) === JSON.stringify(w.oczekiwane))
  && W.KR.every((w) => (f.kr ?? akcja)(w.liczbaDanych, w.liczbaPlotna, w.nowaZakreslacza, w.czekaNaPodmiane) === w.oczekiwane);
let bledy = 0;
const wynik = (n, ok) => { console.log(`${ok ? 'OK  ' : 'BŁĄD'} ${n}`); if (!ok) bledy++; };
wynik(`prototyp zgodny z ${W.CE.length} CE i ${W.KR.length} KR`, zgodne(stanCelu));
const mutantyCE = {
  'CE bez warunku rodzaju': (r, w, c) => (c === null ? { stan: 'brak' } : stanCelu('oczka', w, c)),
  'CE <= zamiast <': (r, w, c) => (r !== 'oczka' || c === null ? { stan: 'brak' } : w <= c ? { stan: 'ponizej', roznica: c - w } : stanCelu(r, w, c)),
  'CE różnica ze znakiem': (r, w, c) => { const s = stanCelu(r, w, c); return s.roznica !== undefined ? { ...s, roznica: w - c } : s; },
};
const mutantyKR = {
  'KR bez echa': (d, p, n, c) => (p === d && c ? 'zmiana' : akcja(d, p, n, c)),
  'KR prostuje też pióro': (d, p, n, c) => (p === d + 1 ? 'prostujIDopisz' : akcja(d, p, n, c)),
  'KR echo także przy gumce': (d, p, n, c) => (c && p <= d ? 'echo' : akcja(d, p, n, c)),
  'KR bez rozjazdu': (d, p, n, c) => (p > d + 1 ? (n ? 'prostujIDopisz' : 'dopisz') : akcja(d, p, n, c)),
};
for (const [n, f] of Object.entries(mutantyCE)) wynik(`mutant zabity: ${n}`, !zgodne(f));
for (const [n, f] of Object.entries(mutantyKR)) { const g = (...a) => stanCelu(...a); g.kr = f; wynik(`mutant zabity: ${n}`, !zgodne(g)); }
console.log(bledy ? `${bledy} błędów` : 'OK: wektory CE/KR zgodne, mutanty zabite');
process.exit(bledy ? 1 : 0);
