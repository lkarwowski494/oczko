// PU-Z17, PU-Z18 (katalog: „Oczekujące 1.0.3”). ZM-33 (U12, ADR-0040) i ZM-34 (U13, ADR-0041): testy Swift przed kodem leżą w `tests/akceptacja/swift/OczkoWzorLogikaTests/`
// (poza pakietem, bo bez typów pakiet się nie kompiluje i bramka iOS `swift test` byłaby czerwona; P-1203). Ta kontrola pokazuje ich czerwień w `npm run test:akceptacja`:
// pada, dopóki 08-B nie przeniesie funkcji do `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/` i testów do `Tests/OczkoWzorLogikaTests/` bez usuwania żadnej funkcji testu.
// 08 przenosi ją do głównego zestawu (`tests/adaptery/`) w tym samym commicie (DS-02, jak TQ1 `xctest-krok-minus-1-0-2`).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { poprawnePowiekszenie } from '../../../src/domena/miejsce';

const KORZEN = join(__dirname, '../../..');
const AKCEPTACJA = join(KORZEN, 'tests/akceptacja/swift/OczkoWzorLogikaTests');
const PAKIET = join(KORZEN, 'modules/oczko-wzor/Pakiet');
const funkcjeTestow = (tekst: string) => [...tekst.matchAll(/func (test\w+)\s*\(/g)].map((m) => m[1]).sort();
const czytaj = (p: string) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

describe('ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203)', () => {
  const pliki = readdirSync(AKCEPTACJA).filter((f) => f.endsWith('.swift')).sort();
  test('ZM-33 ZM-34 zestaw szkiców: 4 pliki (wektory z repo, U12, KR, U13) [ZIELONY-OK: kontrola wejścia — szkice istnieją przed kodem]', () => {
    expect(pliki).toEqual(['PolitykaKreskiTests.swift', 'ProstowanieKreskiTests.swift', 'SkalaWzoruTests.swift', 'WektoryRepo.swift']);
  });
  test.each([['ZM-33 PU-Z17', 'ProstowanieKreski'], ['ZM-33 PU-Z17', 'PolitykaKreski'], ['ZM-34 PU-Z18', 'SkalaWzoru']])('%s: `%s` w Sources/OczkoWzorLogika i jego testy w Tests/OczkoWzorLogikaTests (te same funkcje testów)', (_id, typ) => {
    expect({ typ, zrodlo: /public enum \w+/.exec(czytaj(join(PAKIET, `Sources/OczkoWzorLogika/${typ}.swift`)))?.[0] ?? null }).toEqual({ typ, zrodlo: `public enum ${typ}` });
    const szkic = funkcjeTestow(czytaj(join(AKCEPTACJA, `${typ}Tests.swift`)));
    expect(szkic.length).toBeGreaterThan(0);
    expect({ typ, testy: funkcjeTestow(czytaj(join(PAKIET, `Tests/OczkoWzorLogikaTests/${typ}Tests.swift`))) }).toEqual({ typ, testy: expect.arrayContaining(szkic) });
  });
  test('ZM-33 ZM-34 wektory czytane z repo (jedno źródło): WektoryRepo.swift w Tests/OczkoWzorLogikaTests wskazuje wektory-u12.json, wektory-u13.json i wektory-1-0-3.json', () => {
    const t = czytaj(join(PAKIET, 'Tests/OczkoWzorLogikaTests/WektoryRepo.swift'));
    for (const plik of ['wektory-u12.json', 'wektory-u13.json', 'wektory-1-0-3.json']) expect({ plik, jest: t.includes(plik) }).toEqual({ plik, jest: true });
  });
  test('ZM-34 PU-Z18: krotności zapamiętane z wektorów SK (> 1,01) i zgłoszone ZG są poprawnym powiększeniem w TS (`poprawnePowiekszenie`), więc zapis z widoku trafia do miejsca wzoru [ZIELONY-OK: strażnik zgodności wektorów 05 z walidacją miejsca 1.0.2]', () => {
    const u13 = JSON.parse(readFileSync(join(KORZEN, 'docs/architektura/eksperymenty/1-0-3/prostowanie/Tests/ProstowanieTests/wektory-u13.json'), 'utf8')) as { skala: { id: string; zapamietana: number | null }[]; zgloszenie: { id: string; oczekiwane: number | null }[] };
    const krotnosci = [...u13.skala.map((w) => w.zapamietana), ...u13.zgloszenie.map((w) => w.oczekiwane)].filter((k): k is number => k !== null);
    expect(krotnosci.length).toBeGreaterThan(0);
    for (const k of krotnosci) expect({ k, ok: poprawnePowiekszenie(k) }).toEqual({ k, ok: true });
  });
});
