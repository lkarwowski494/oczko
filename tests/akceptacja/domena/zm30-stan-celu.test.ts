// PU-Z13 (katalog: „Oczekujące 1.0.3”). ZM-30 (U8-A, ADR-0039 reguła 3, P-1187; projekt 04 P-1193): porównanie licznika oczek z celem — czysta funkcja domeny.
// Wyrocznia: wektory CE-01…CE-07 (`docs/architektura/wektory-1-0-3.json`, rola 05) i relacja ze specyfikacji 04 (`docs/design/1-0-3.md` § U8-A: poniżej / równość /
// powyżej; puste albo 0 = brak celu; tylko licznik typu „Oczka”), nie kod. Moduł i sygnatura `stanCelu(rodzaj, wartosc, cel)` w `src/domena/cel-oczek.ts` to propozycja 07
// (P-1202): 08 może je zmienić, asercje (wektory, relacja) zostają.
import { join } from 'node:path';
import fc from 'fast-check';
import wektory from '../../../docs/architektura/wektory-1-0-3.json';
import type { RodzajLicznika } from '../../../src/przypadki-uzycia/licznik';
import { eksportLubZnacznik, licznikWektorow, modulLubZnacznik, opcjeWlasnosci } from '../../narzedzia/akceptacja';

type Stan = { stan: 'brak' | 'ponizej' | 'rowny' | 'powyzej'; roznica?: number };
type Wektor = { id: string; opis: string; rodzaj: RodzajLicznika; wartosc: number; cel: number | null; oczekiwane: Stan };
const CE = (wektory as unknown as { CE: Wektor[] }).CE;
const stanCelu = () => eksportLubZnacznik<(rodzaj: RodzajLicznika, wartosc: number, cel: number | null) => Stan>(
  modulLubZnacznik(join(__dirname, '../../../src/domena/cel-oczek'), 'ZM-30 stanCelu'), 'stanCelu', 'ZM-30 stanCelu');
/** Porównanie tylko pól wektora: `roznica` sprawdzana, gdy wektor ją podaje; przy „brak” różnicy nie ma (licznik wygląda jak dziś). */
const zgodny = (w: Stan, o: Stan) => {
  expect(w.stan).toBe(o.stan);
  if (o.roznica !== undefined) expect(w.roznica).toBe(o.roznica);
  if (o.stan === 'brak') expect(w.roznica ?? null).toBeNull();
};

describe('ZM-30 stanCelu — wektory CE (rola 05)', () => {
  const licznik = licznikWektorow();
  test.each(CE.map((w) => [w.id, w] as const))('ZM-30 %s', (_id, w) => licznik.sprawdz(() => zgodny(stanCelu()(w.rodzaj, w.wartosc, w.cel), w.oczekiwane)));
  test('ZM-30 CE: wykonano wszystkie wektory (CE-01…CE-07)', () => {
    expect(CE.map((w) => w.id)).toEqual(['CE-01', 'CE-02', 'CE-03', 'CE-04', 'CE-05', 'CE-06', 'CE-07']);
    licznik.wynik(CE.length);
  });
});

describe('ZM-30 stanCelu — relacja ze specyfikacji 04 (P-1193)', () => {
  test('ZM-30 PU-Z13: licznik oczek, cel 1–9999, wartość ≥ 0 → stan według znaku (wartość − cel), różnica = |wartość − cel|', () => {
    const f = stanCelu();
    fc.assert(fc.property(fc.integer({ min: 0, max: 20_000 }), fc.integer({ min: 1, max: 9_999 }), (wartosc, cel) => {
      const d = wartosc - cel;
      zgodny(f('oczka', wartosc, cel), { stan: d < 0 ? 'ponizej' : d === 0 ? 'rowny' : 'powyzej', roznica: Math.abs(d) });
    }), opcjeWlasnosci());
  });
  test('ZM-30 PU-Z13: brak celu (null albo 0) i licznik rzędów → „brak” (bez porównania), dla każdej wartości', () => {
    const f = stanCelu();
    fc.assert(fc.property(fc.integer({ min: 0, max: 20_000 }), fc.constantFrom<number | null>(null, 0), fc.integer({ min: 1, max: 9_999 }), (wartosc, pusty, cel) => {
      zgodny(f('oczka', wartosc, pusty), { stan: 'brak' });
      zgodny(f('rzedy', wartosc, cel), { stan: 'brak' });
    }), opcjeWlasnosci());
  });
  test('ZM-30 PU-Z13: −1 z 65 przy celu 64 wraca do „rowny”; zerowanie przy celu 64 → „ponizej” 64 (projekt 04: „0 / 64”)', () => {
    const f = stanCelu();
    zgodny(f('oczka', 65, 64), { stan: 'powyzej', roznica: 1 });
    zgodny(f('oczka', 64, 64), { stan: 'rowny', roznica: 0 });
    zgodny(f('oczka', 0, 64), { stan: 'ponizej', roznica: 64 });
  });
});
