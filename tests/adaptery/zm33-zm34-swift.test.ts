// PRZENIESIONY z tests/akceptacja/kontrole/zm33-zm34-swift.test.ts do głównego zestawu (DS-02, P-1203) w commicie, który zazielenia U12 (IM2 08-B, P-1214; U13: IM1, P-1213).
// PU-372 (dawniej PU-Z17), PU-371 (dawniej PU-Z18). ZM-33 (U12, ADR-0040) i ZM-34 (U13, ADR-0041): testy Swift z wektorami leżą w pakiecie oczko-wzor
// (`modules/oczko-wzor/Pakiet/Tests/OczkoWzorLogikaTests/`, bramka iOS `swift test`); ta kontrola pilnuje, że funkcje są w Sources/OczkoWzorLogika, a testy ze szkiców TQ2
// (te same nazwy funkcji co w szkicach przed kodem, f7e689fa) są w pakiecie i żaden nie został usunięty. Zmiana wobec wersji przed kodem: szkiców w tests/akceptacja/swift
// już nie ma (przeniesione `git mv`), więc lista funkcji szkicu jest zapisana tu wprost, a kontrola wejścia „4 pliki szkiców” sprawdza stan końcowy: 4 pliki w pakiecie, 0 szkiców.
// Wynik `swift test` sprawdza bramka iOS, nie ten test.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { poprawnePowiekszenie } from '../../src/domena/miejsce';

const KORZEN = join(__dirname, '../..');
const SZKICE = join(KORZEN, 'tests/akceptacja/swift/OczkoWzorLogikaTests');
const PAKIET = join(KORZEN, 'modules/oczko-wzor/Pakiet');
const funkcjeTestow = (tekst: string) => [...tekst.matchAll(/func (test\w+)\s*\(/g)].map((m) => m[1]).sort();
const czytaj = (p: string) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
/** Funkcje testów ze szkiców TQ2 (f7e689fa: tests/akceptacja/swift/OczkoWzorLogikaTests/*Tests.swift). */
const SZKIC: Record<string, string[]> = {
  ProstowanieKreski: ['testIdempotencja', 'testJednaKreskaNaWejsciuJednaNaWyjsciu', 'testWektoryU12'],
  PolitykaKreski: ['testWektoryKR'],
  SkalaWzoru: ['testObrotBezGestuNieZapisuje', 'testSkalaPrzyOtwarciu', 'testZgloszeniePowiekszenia'],
};

describe('ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203)', () => {
  test('ZM-33 ZM-34 zestaw: 4 pliki (wektory z repo, U12, KR, U13) w Tests/OczkoWzorLogikaTests, żaden szkic nie został w tests/akceptacja/swift', () => {
    const wPakiecie = readdirSync(join(PAKIET, 'Tests/OczkoWzorLogikaTests')).filter((f) => f.endsWith('.swift'));
    for (const f of ['PolitykaKreskiTests.swift', 'ProstowanieKreskiTests.swift', 'SkalaWzoruTests.swift', 'WektoryRepo.swift']) expect({ f, jest: wPakiecie.includes(f) }).toEqual({ f, jest: true });
    expect(existsSync(SZKICE) ? readdirSync(SZKICE).filter((f) => f.endsWith('.swift')) : []).toEqual([]);
  });
  test.each([['ZM-33 PU-372', 'ProstowanieKreski'], ['ZM-33 PU-372', 'PolitykaKreski'], ['ZM-34 PU-371', 'SkalaWzoru']])('%s: `%s` w Sources/OczkoWzorLogika i jego testy w Tests/OczkoWzorLogikaTests (te same funkcje testów co szkic)', (_id, typ) => {
    expect({ typ, zrodlo: /public enum \w+/.exec(czytaj(join(PAKIET, `Sources/OczkoWzorLogika/${typ}.swift`)))?.[0] ?? null }).toEqual({ typ, zrodlo: `public enum ${typ}` });
    const szkic = SZKIC[typ] ?? [];
    expect(szkic.length).toBeGreaterThan(0);
    expect({ typ, testy: funkcjeTestow(czytaj(join(PAKIET, `Tests/OczkoWzorLogikaTests/${typ}Tests.swift`))) }).toEqual({ typ, testy: expect.arrayContaining(szkic) });
  });
  test('ZM-33 ZM-34 wektory czytane z repo (jedno źródło): WektoryRepo.swift w Tests/OczkoWzorLogikaTests wskazuje wektory-u12.json, wektory-u13.json i wektory-1-0-3.json', () => {
    const t = czytaj(join(PAKIET, 'Tests/OczkoWzorLogikaTests/WektoryRepo.swift'));
    for (const plik of ['wektory-u12.json', 'wektory-u13.json', 'wektory-1-0-3.json']) expect({ plik, jest: t.includes(plik) }).toEqual({ plik, jest: true });
  });
  test('ZM-33: `ProstowanieKreski.swift` w pakiecie = prototyp 05 bez zmian (ADR-0040 kontrakt 2: przeniesiony bez zmian)', () => {
    const prototyp = readFileSync(join(KORZEN, 'docs/architektura/eksperymenty/1-0-3/prostowanie/Sources/Prostowanie/ProstowanieKreski.swift'), 'utf8');
    expect(czytaj(join(PAKIET, 'Sources/OczkoWzorLogika/ProstowanieKreski.swift')) === prototyp).toBe(true);
  });
  test('ZM-34 PU-371: krotności zapamiętane z wektorów SK (> 1,01) i zgłoszone ZG są poprawnym powiększeniem w TS (`poprawnePowiekszenie`), więc zapis z widoku trafia do miejsca wzoru [strażnik zgodności wektorów 05 z walidacją miejsca 1.0.2]', () => {
    const u13 = JSON.parse(readFileSync(join(KORZEN, 'docs/architektura/eksperymenty/1-0-3/prostowanie/Tests/ProstowanieTests/wektory-u13.json'), 'utf8')) as { skala: { id: string; zapamietana: number | null }[]; zgloszenie: { id: string; oczekiwane: number | null }[] };
    const krotnosci = [...u13.skala.map((w) => w.zapamietana), ...u13.zgloszenie.map((w) => w.oczekiwane)].filter((k): k is number => k !== null);
    expect(krotnosci.length).toBeGreaterThan(0);
    for (const k of krotnosci) expect({ k, ok: poprawnePowiekszenie(k) }).toEqual({ k, ok: true });
  });
});
