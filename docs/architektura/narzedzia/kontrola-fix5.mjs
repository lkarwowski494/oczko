// kontrola-fix5.mjs — kontrola dokumentów roli 05 fix-5 (NZ-08-P4-05, P-151, P-156): ADR-0008 po P-142 (4a) i N3,
// kontrakt prośby o ocenę (P-150 E2-1a) oraz — od AR5 (2026-12-14, P-1253) — drugi moment `wejscie_na_spokojny_ekran` (PO-12–PO-27, 1.0.4).
// Przed poprawką czerwone (dowód stanu wyjściowego), po poprawce zielone.
// Użycie: node docs/architektura/narzedzia/kontrola-fix5.mjs [--id adr4a,n3,...]   (kod 1, gdy któraś pozycja nie przechodzi)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const K = join(import.meta.dirname, '../../..');
const czytaj = (p) => (existsSync(join(K, p)) ? readFileSync(join(K, p), 'utf8') : '');
const sekcja = (tekst, naglowek) => tekst.split(/^## /m).find((s) => s.startsWith(naglowek)) ?? '';
const adr8 = czytaj('docs/adr/0008-plus-jeden-z-ekranu-blokady-dziennik.md');
const fix5 = sekcja(adr8, 'Uzupełnienie 2026-10-26 (fix-5');

const moduly = czytaj('docs/architektura/moduly.md');
const konf = czytaj('src/konfiguracja.ts');
const liczba = (n) => { const m = konf.match(new RegExp(`export const ${n} = (\\d+);`)); return m ? Number(m[1]) : null; };
const plikWektorow = (() => { try { return JSON.parse(czytaj('docs/architektura/wektory-prosby-o-ocene.json')); } catch { return {}; } })();
const wektory = plikWektorow.wektory ?? [];                 // moment 1: PO-01–PO-11
const wektory2 = plikWektorow.wektory_drugi_moment ?? [];   // moment 2 i regresja momentu 1: PO-12–PO-27 (1.0.4)
const klucz = (w) => `${w.id}${w.wariant ?? ''}`;
/** Tabela PO-nn[x] → oczekiwane z docs/wzrost.md (rola 11): „tak” / „jak brak prośby (PO-02)” = true, „nie…” = false. */
const zWzrostu = new Map([...czytaj('docs/wzrost.md').matchAll(/^\| (PO-\d{2}[a-z]?) \|[^|\n]*\| ([^|\n]+) \|$/gm)].map((m) => [m[1], /^(tak|jak brak prośby)/.test(m[2].trim())]));
const numer = (k) => Number(/PO-(\d+)/.exec(k)[1]);
const DATA = /^(\d{4})-(\d{2})-(\d{2})$/;
const nrDnia = (s) => {
  const m = typeof s === 'string' ? DATA.exec(s) : null;
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d.getTime() / 86_400_000 : null;
};
/** Wzorzec bramki z tekstu kontraktu (niezależny rachunek; kod 08 sprawdza test oczekujący na tych samych wektorach). */
function wzorzec(w, odstepDni) {
  if (w.zdarzenie !== 'zamknieto_karte_ukonczenia' || w.dostepna !== true || typeof w.wersja !== 'string' || !w.wersja) return false;
  const dzis = nrDnia(w.dzis);
  if (dzis === null) return false;
  return oknoProsby(w, dzis, odstepDni);
}
/** Wspólny ogon obu momentów (PROSB_NA_WERSJE = 1, ODSTEP_PROSBY_DNI): zapis ostatniej prośby; brak albo zły kształt = jak brak prośby (PO-11). */
function oknoProsby(w, dzis, odstepDni, m = {}) {
  const o = w.ostatniaProsba;
  if (!o || typeof o !== 'object' || typeof o.wersja !== 'string' || !o.wersja || nrDnia(o.dzien) === null) return true; // PO-11
  if (!m.bezWersji && o.wersja === w.wersja) return false; // PROSB_NA_WERSJE = 1 (PO-03, PO-10, PO-16)
  const roznica = dzis - nrDnia(o.dzien);
  if (m.bezOdstepu) return roznica >= 0;
  return roznica >= 0 && roznica >= odstepDni; // PO-09, PO-04/05, PO-20
}
/**
 * Wzorzec drugiego momentu (P-1246, P-1253): zdarzenie `wejscie_na_spokojny_ekran`, dni z robótką całkowite i ≥ próg, ostatni dzień z robótką = dzis,
 * limitWyczerpany i inneOkno dokładnie `false`, dalej okno prośby jak w momencie 1. `m` = mutacje do sprawdzenia czułości wyroczni.
 */
function wzorzecDrugi(w, odstepDni, prog, m = {}) {
  if (w.zdarzenie !== 'wejscie_na_spokojny_ekran' || (!m.bezDostepnej && w.dostepna !== true) || typeof w.wersja !== 'string' || !w.wersja) return false;
  const dzis = nrDnia(w.dzis);
  if (dzis === null) return false;
  const p = prog + (m.progPlus ?? 0);
  const dni = w.dniZRobotka;
  if (typeof dni !== 'number' || !(m.ulamek ? Number.isFinite(dni) : Number.isInteger(dni)) || dni < p) return false;
  const ostatni = nrDnia(w.ostatniDzienZRobotka);
  if (!m.bezOstatniego && (m.ostatniNieMniejszy ? !(ostatni !== null && ostatni >= dzis) : m.ostatniNieWiekszy ? !(ostatni !== null && ostatni <= dzis) : ostatni !== dzis)) return false;
  if (!m.bezLimitu && w.limitWyczerpany !== false) return false;
  if (!m.bezOkna && w.inneOkno !== false) return false;
  return oknoProsby(w, dzis, odstepDni, m);
}
/** Mutanty wzorca drugiego momentu: każdy musi zginąć na co najmniej jednym wektorze (wyrocznia nie jest ślepa na żadną regułę). */
const MUTANTY = { 'próg + 1': { progPlus: 1 }, 'próg − 1': { progPlus: -1 }, 'bez ostatniego dnia': { bezOstatniego: true }, 'ostatni ≥ dzis': { ostatniNieMniejszy: true }, 'ostatni ≤ dzis': { ostatniNieWiekszy: true },
  'ułamek dozwolony': { ulamek: true }, 'bez limitu': { bezLimitu: true }, 'bez „innego okna”': { bezOkna: true }, 'bez odstępu': { bezOdstepu: true }, 'bez limitu na wersję': { bezWersji: true }, 'bez dostępności': { bezDostepnej: true } };

/** id → lista [opis, warunek]. */
const KONTROLE = {
  adr4a: [['ADR-0008: przy `uwaga != null` przycisk +1 zostaje (P-142 4a), bez zdania „zamiast przycisku komunikat”', () => !/zamiast przycisku/.test(adr8) && /`uwaga != null`[^\n]*przycisk \+1 zostaje[^\n]*P-142 \(4a\)/.test(adr8)]],
  n3: [['ADR-0008 (fix-5): ryzyko nazwane N3 — zegarek ze stanem v2 nie widzi blokady; brzegowe; bez odrzucenia na telefonie (P-151)', () => ['N3', 'brzegowe', 'X-ZG-11', 'P-151', 'nie odrzuca'].every((s) => fix5.includes(s)) && /stan\w* v2/.test(fix5)]],
  po: [
    ['stałe ODSTEP_PROSBY_DNI = 14 i PROSB_NA_WERSJE = 1 w src/konfiguracja.ts i w tabeli „Konfiguracja”', () => liczba('ODSTEP_PROSBY_DNI') === 14 && liczba('PROSB_NA_WERSJE') === 1 && /\| `ODSTEP_PROSBY_DNI` \(dni\) \| 14 \|/.test(sekcja(moduly, 'Konfiguracja')) && /\| `PROSB_NA_WERSJE` \(prośby na wersję\) \| 1 \|/.test(sekcja(moduly, 'Konfiguracja'))],
    ['stała PROG_DNI_PROSBY = 3 w src/konfiguracja.ts i w tabeli „Konfiguracja” (P-1246, P-1253)', () => liczba('PROG_DNI_PROSBY') === 3 && /\| `PROG_DNI_PROSBY` \(dni z robótką\) \| 3 \|[^\n]*P-1246/.test(sekcja(moduly, 'Konfiguracja'))],
    ['typy drugiego momentu w src/domena/ocena.ts: `wejscie_na_spokojny_ekran`, `dniZRobotka`, `ostatniDzienZRobotka`, `limitWyczerpany`, `inneOkno`; sekcja „Prośba o ocenę” opisuje je i P-1253…P-1256', () => {
      const t = czytaj('src/domena/ocena.ts'), k = sekcja(moduly, 'Prośba o ocenę');
      return ["'wejscie_na_spokojny_ekran'", 'dniZRobotka?: unknown', 'ostatniDzienZRobotka?: unknown', 'limitWyczerpany?: boolean', 'inneOkno?: boolean'].every((x) => t.includes(x))
        && ['wejscie_na_spokojny_ekran', 'dniZRobotka', 'ostatniDzienZRobotka', 'limitWyczerpany', 'inneOkno', 'limitZawczasu', 'PROG_DNI_PROSBY', 'P-1253', 'P-1254', 'P-1255', 'P-1256'].every((x) => k.includes(x));
    }],
    ['sygnatura czyProsicOOcene w „Funkcje domeny” i sekcja „Prośba o ocenę” w moduly.md; typy w src/domena/ocena.ts', () => /\| `ocena\.ts` \| `czyProsicOOcene\(w: WejscieProsby\): boolean` \|/.test(sekcja(moduly, 'Funkcje domeny')) && ['ostatnia_prosba_o_ocene', 'requestReview', 'P-156'].every((t) => sekcja(moduly, 'Prośba o ocenę').includes(t)) && ['export interface WejscieProsby', 'export type ZdarzenieProsby', 'export type OstatniaProsba'].every((t) => czytaj('src/domena/ocena.ts').includes(t))],
    ['klucz `ostatnia_prosba_o_ocene` w dane.md: stan urządzenia, bez iCloud, pomijany przy imporcie (P-156 Q1a)', () => /^\| `ostatnia_prosba_o_ocene` \| `\{ wersja, dzien \}`[^\n]*\| nie \(stan urządzenia\) \| przy imporcie pomijany \|[^\n]*P-156/m.test(czytaj('docs/architektura/dane.md'))],
    ['wektory momentu 1: te same ID i oczekiwania co tabela PO-01–PO-11 w docs/wzrost.md', () => {
      const id = [...new Set(wektory.map((w) => w.id))], t1 = [...zWzrostu.keys()].filter((k) => numer(k) <= 11);
      return t1.length === 11 && id.length === 11 && id.every((x) => zWzrostu.has(x)) && wektory.every((w) => w.oczekiwane === zWzrostu.get(w.id)); // także warianty: oczekiwanie z tabeli ID
    }],
    ['wektory momentu 1 zgodne z wzorcem bramki liczonym z kontraktu (odstęp ze stałej)', () => wektory.length > 11 && wektory.every((w) => wzorzec(w.wejscie, liczba('ODSTEP_PROSBY_DNI')) === w.oczekiwane)],
    ['wektory drugiego momentu: każdy wiersz PO-12–PO-21c z docs/wzrost.md ma wektor, oczekiwanie z tabeli (wariant: klucz `ID+wariant`, a bez niego ID), dopisane PO-22+ mają `zrodlo`', () => {
      const t2 = [...zWzrostu.keys()].filter((k) => numer(k) >= 12);
      const wTabeli = (w) => (zWzrostu.has(klucz(w)) ? zWzrostu.get(klucz(w)) : zWzrostu.get(w.id));
      return t2.length === 16 && t2.every((k) => wektory2.some((w) => klucz(w) === k || w.id === k))
        && wektory2.every((w) => (zWzrostu.has(klucz(w)) || zWzrostu.has(w.id) ? w.oczekiwane === wTabeli(w) : typeof w.zrodlo === 'string' && numer(w.id) >= 22))
        && new Set(wektory2.map(klucz)).size === wektory2.length;
    }],
    ['wektory drugiego momentu zgodne z wzorcem liczonym z kontraktu (odstęp i próg ze stałych)', () => wektory2.length >= 30 && wektory2.every((w) => wzorzecDrugi(w.wejscie, liczba('ODSTEP_PROSBY_DNI'), liczba('PROG_DNI_PROSBY')) === w.oczekiwane || (w.wejscie.zdarzenie === 'zamknieto_karte_ukonczenia' && wzorzec(w.wejscie, liczba('ODSTEP_PROSBY_DNI')) === w.oczekiwane))],
    ['wyrocznia drugiego momentu nie jest ślepa: każdy z 11 mutantów wzorca ginie na ≥ 1 wektorze', () => {
      const ok = (m) => wektory2.some((w) => w.wejscie.zdarzenie === 'wejscie_na_spokojny_ekran' && wzorzecDrugi(w.wejscie, liczba('ODSTEP_PROSBY_DNI'), liczba('PROG_DNI_PROSBY'), m) !== w.oczekiwane);
      const zywe = Object.entries(MUTANTY).filter(([, m]) => !ok(m)).map(([n]) => n);
      if (zywe.length) console.log(`     żywe mutanty: ${zywe.join(', ')}`);
      return zywe.length === 0;
    }],
    ['wektory bez NaN i Infinity (nie mieszczą się w JSON); wszystkie wejścia mają `zdarzenie` z listy `ZdarzenieProsby`', () => {
      const lista = [...(/export type ZdarzenieProsby =([^;]+);/.exec(czytaj('src/domena/ocena.ts'))?.[1] ?? '').matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
      return lista.length === 9 && [...wektory, ...wektory2].every((w) => lista.includes(w.wejscie.zdarzenie));
    }],
    ['test oczekujący tests/akceptacja/domena/prosba-o-ocene.test.ts (moment 1) przeniesiony przez 08 do tests/domena/prosba-o-ocene.test.ts i czyta wektory', () => /P-150/.test(czytaj('tests/domena/prosba-o-ocene.test.ts')) && czytaj('tests/domena/prosba-o-ocene.test.ts').includes('wektory-prosby-o-ocene.json')],
    ['test oczekujący drugiego momentu czyta `wektory_drugi_moment` (tests/akceptacja/domena/prosba-o-ocene-drugi-moment.test.ts albo, po 08, tests/domena/prosba-o-ocene.test.ts)', () => ['tests/akceptacja/domena/prosba-o-ocene-drugi-moment.test.ts', 'tests/domena/prosba-o-ocene.test.ts'].some((p) => czytaj(p).includes('wektory_drugi_moment') && czytaj(p).includes('P-1246'))],
    ['paczka 05 → 08 i 07 w docs/wzrost/oc1-paczka.md i decyzje P-1253…P-1256 w docs/decyzje.md', () => {
      const dec = czytaj('docs/decyzje.md');
      return /^## 05 → 08 i 07/m.test(czytaj('docs/wzrost/oc1-paczka.md')) && ['P-1253', 'P-1254', 'P-1255', 'P-1256'].every((id) => new RegExp(`^\\| ${id} \\|`, 'm').test(dec));
    }],
  ],
};

const i = process.argv.indexOf('--id');
const wybrane = i > 0 ? process.argv[i + 1].split(',') : Object.keys(KONTROLE);
let zle = 0, razem = 0;
for (const id of wybrane) {
  for (const [opis, warunek] of KONTROLE[id] ?? [[`nieznane id ${id}`, () => false]]) {
    razem += 1;
    const ok = warunek();
    if (!ok) zle += 1;
    console.log(`${ok ? 'OK  ' : 'BRAK'} (${id}) ${opis}`);
  }
}
console.log(`kontrola fix-5: ${razem - zle}/${razem}`);
process.exit(zle ? 1 : 0);
