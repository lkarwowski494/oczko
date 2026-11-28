// Repozytorium licznika i jego zdarzeń (moduly.md „Ścieżka zapisu +1”, ADR-0002, ADR-0005): odczyt stanu, dopisanie zdarzenia
// (historia tylko dopisywana), pamięć podręczna wartości, dni limitu (`zapis-dnia-limitu.sql`, dane.md) i ostatnia praca projektu.
import type { DzienLimitu } from '../../domena/limit';
import type { ZdarzenieLicznika } from '../../domena/scal';
import type { PortBazy } from '../../domena/porty';
import { BladDanych } from '../../domena/bledy';
import { celZPary } from '../../domena/cel-pary';
import { licznikCalosci } from '../../domena/licznik-calosci';
import { ZNACZENIE_NOWEGO_LICZNIKA } from '../../konfiguracja';
import { STANY, type RodzajUrzadzenia, type RodzajZdarzenia, type ZrodloZdarzenia } from '../../domena/stany';
import { liczba, liczbaLubNull, listaTekstow, tekst, tekstLubNull, wiersze } from './wiersze';

export type StanLicznika = {
  id: string; projektId: string; wartosc: number; glowa: string | null; zablokowany: boolean; konflikt: boolean;
  rodzaj: 'rzedy' | 'oczka'; usuniety: boolean; // usunięty licznik, część albo projekt (kosz, P-026)
  krok: 1 | 2; // ZM-24: ile zdarzeń `plus` zapisuje jedno stuknięcie (licznik.krok, KROK_MAKS)
};
export type NoweZdarzenie = {
  id: string; licznikId: string; rodzaj: RodzajZdarzenia; wartosc: number | null; wartoscPo: number; rodzice: string[]; cofa: string[];
  zrodlo: ZrodloZdarzenia; urzadzenie: string; czasMs: number; strefa: string; dzien: string;
  urzadzenieRodzaj?: RodzajUrzadzenia | null; // P-247 U6a: „iPhone” / „iPad” w wyborze wersji; brak = NULL
};

export async function stanLicznika(tx: PortBazy, licznikId: string): Promise<StanLicznika | null> {
  const [w] = await wiersze(tx.all(
    `SELECT l.id, c.projekt_id, l.wartosc, l.glowa, l.zablokowany, l.konflikt, l.rodzaj, l.krok,
            (l.usunieto_ms IS NOT NULL OR c.usunieto_ms IS NOT NULL OR p.usunieto_ms IS NOT NULL) AS usuniety
       FROM licznik l JOIN czesc c ON c.id = l.czesc_id JOIN projekt p ON p.id = c.projekt_id WHERE l.id = ?`, [licznikId]), 'stanLicznika');
  if (!w) return null;
  const rodzaj = tekst(w, 'rodzaj');
  return {
    id: tekst(w, 'id'), projektId: tekst(w, 'projekt_id'), wartosc: liczba(w, 'wartosc'), glowa: tekstLubNull(w, 'glowa'),
    zablokowany: liczba(w, 'zablokowany') === 1, konflikt: liczba(w, 'konflikt') === 1, rodzaj: rodzaj === 'oczka' ? 'oczka' : 'rzedy',
    usuniety: liczba(w, 'usuniety') === 1, krok: liczba(w, 'krok') === 2 ? 2 : 1, // CHECK (krok IN (1, 2))
  };
}

export async function dopiszZdarzenie(tx: PortBazy, z: NoweZdarzenie): Promise<void> {
  await tx.run(
    `INSERT INTO zdarzenie (id, licznik_id, rodzaj, wartosc, wartosc_po, rodzice, cofa, zrodlo, urzadzenie, urzadzenie_rodzaj, czas_ms, strefa, dzien)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [z.id, z.licznikId, z.rodzaj, z.wartosc, z.wartoscPo, JSON.stringify(z.rodzice), JSON.stringify(z.cofa), z.zrodlo, z.urzadzenie, z.urzadzenieRodzaj ?? null, z.czasMs, z.strefa, z.dzien],
  );
}
/** Pamięć podręczna wyniku `scal` w tej samej transakcji co zdarzenie (schemat.sql, `licznik.wartosc`). */
export async function ustawStan(tx: PortBazy, licznikId: string, s: { wartosc: number; glowa: string | null; konflikt?: boolean }): Promise<void> {
  if (s.konflikt === undefined) await tx.run('UPDATE licznik SET wartosc = ?, glowa = ? WHERE id = ?', [s.wartosc, s.glowa, licznikId]);
  else await tx.run('UPDATE licznik SET wartosc = ?, glowa = ?, konflikt = ? WHERE id = ?', [s.wartosc, s.glowa, s.konflikt ? 1 : 0, licznikId]);
}
export async function zapiszOstatniaPrace(tx: PortBazy, projektId: string, czasMs: number): Promise<void> {
  await tx.run('UPDATE projekt SET ostatnia_praca_ms = max(ostatnia_praca_ms, ?) WHERE id = ?', [czasMs, projektId]);
}

export type ZdarzenieZapisane = { id: string; rodzaj: RodzajZdarzenia; wartoscPo: number; rodzice: string[]; cofa: string[]; dzien: string; czasMs: number; zrodlo: string; urzadzenie: string };
export async function zdarzenie(tx: PortBazy, id: string): Promise<ZdarzenieZapisane | null> {
  const [w] = await wiersze(tx.all('SELECT id, rodzaj, wartosc_po, rodzice, cofa, dzien, czas_ms, zrodlo, urzadzenie FROM zdarzenie WHERE id = ?', [id]), 'zdarzenie');
  if (!w) return null;
  const rodzaj = tekst(w, 'rodzaj');
  const r = STANY['zdarzenie.rodzaj'].find((x) => x === rodzaj);
  if (r === undefined) throw new BladDanych(`zdarzenie ${id}: nieznany rodzaj`); // CHECK w schemacie, więc stan niemożliwy
  return { id: tekst(w, 'id'), rodzaj: r, wartoscPo: liczba(w, 'wartosc_po'), rodzice: listaTekstow(w, 'rodzice'), cofa: listaTekstow(w, 'cofa'), dzien: tekst(w, 'dzien'),
    czasMs: liczba(w, 'czas_ms'), zrodlo: tekst(w, 'zrodlo'), urzadzenie: tekst(w, 'urzadzenie') };
}

/** Dni limitu miesiąca `RRRR-MM` (wejście `dni` funkcji limitu). */
export async function dniLimituMiesiaca(tx: PortBazy, miesiac: string): Promise<DzienLimitu[]> {
  const w = await wiersze(tx.all('SELECT dzien, pro FROM dzien_limitu WHERE dzien >= ? AND dzien < ? ORDER BY dzien', [`${miesiac}-01`, `${miesiac}-32`]), 'dniLimitu');
  return w.map((r) => ({ data: tekst(r, 'dzien'), pro: liczba(r, 'pro') === 1 }));
}
/** Czas poprzedniego +1 w dowolnym projekcie (limit.mjs: `ostatniPlus`); przerwa nowego dnia to godzina, więc wystarczą dni od `odDnia` (indeks zdarzenie_dzien). */
export async function ostatniPlus(tx: PortBazy, odDnia: string): Promise<number | null> {
  const [w] = await wiersze(tx.all("SELECT max(czas_ms) AS m FROM zdarzenie WHERE dzien >= ? AND rodzaj = 'plus'", [odDnia]), 'ostatniPlus');
  return w ? liczbaLubNull(w, 'm') : null;
}
/** dane.md „Dni limitu: zapis i scalenie”: jedna data = jeden wiersz, `pro` = OR, najwcześniejszy start; wiersza nigdy nie usuwa (L-16). */
export async function zapiszDzienLimitu(tx: PortBazy, d: { dzien: string; pro: boolean; zaczetoMs: number; zdarzenieId: string }): Promise<void> {
  await tx.run(
    `INSERT INTO dzien_limitu (dzien, pro, zaczeto_ms, zdarzenie_id) VALUES (?, ?, ?, ?)
     ON CONFLICT (dzien) DO UPDATE SET
       pro = max(pro, excluded.pro),
       zdarzenie_id = CASE WHEN excluded.zaczeto_ms < zaczeto_ms THEN excluded.zdarzenie_id ELSE zdarzenie_id END,
       zaczeto_ms = min(zaczeto_ms, excluded.zaczeto_ms)`,
    [d.dzien, d.pro ? 1 : 0, d.zaczetoMs, d.zdarzenieId],
  );
}
/** Łańcuch od głowy wstecz po pierwszym rodzicu, aż do `doId` włącznie; null, gdy `doId` nie leży na łańcuchu (cofnięcie serii z końca, P-091 (3a)). */
export async function seriaOdKonca(tx: PortBazy, glowa: string, doId: string): Promise<{ ids: string[]; rodzicPoczatku: string | null } | null> {
  const w = await wiersze(tx.all(
    `WITH RECURSIVE lancuch(id, rodzic, n) AS (
       SELECT id, json_extract(rodzice, '$[0]'), 0 FROM zdarzenie WHERE id = ?
       UNION ALL
       SELECT z.id, json_extract(z.rodzice, '$[0]'), l.n + 1 FROM zdarzenie z JOIN lancuch l ON z.id = l.rodzic WHERE l.id <> ?
     ) SELECT id, rodzic FROM lancuch ORDER BY n`, [glowa, doId]), 'seriaOdKonca');
  const ostatni = w[w.length - 1];
  if (!ostatni || tekst(ostatni, 'id') !== doId) return null;
  return { ids: w.map((r) => tekst(r, 'id')), rodzicPoczatku: tekstLubNull(ostatni, 'rodzic') };
}

/** Wszystkie zdarzenia licznika w postaci wejścia `scal` (ADR-0005); wartości ustawień z kolumny `wartosc`. */
export async function zdarzeniaDoScalenia(tx: PortBazy, licznikId: string): Promise<ZdarzenieLicznika[]> {
  const w = await wiersze(tx.all('SELECT id, rodzaj, wartosc, rodzice, cofa FROM zdarzenie WHERE licznik_id = ?', [licznikId]), 'zdarzeniaDoScalenia');
  return w.map((r) => {
    const rodzaj = tekst(r, 'rodzaj');
    const rz = STANY['zdarzenie.rodzaj'].find((x) => x === rodzaj);
    if (rz === undefined) throw new BladDanych(`zdarzenie ${tekst(r, 'id')}: nieznany rodzaj`);
    const wartosc = liczbaLubNull(r, 'wartosc');
    return { id: tekst(r, 'id'), licznik: licznikId, rodzaj: rz, ...(wartosc === null ? {} : { wartosc }), rodzice: listaTekstow(r, 'rodzice'), cofa: listaTekstow(r, 'cofa') };
  });
}
/** Treść zapisanego zdarzenia do porównania przy ponownym dostarczeniu (idempotencja po UUID, M-02; inna treść = kolizja, M-14). */
export async function trescZdarzenia(tx: PortBazy, id: string): Promise<{ licznikId: string; rodzaj: string; rodzice: string[]; czasMs: number; urzadzenie: string; zrodlo: string } | null> {
  const [w] = await wiersze(tx.all('SELECT licznik_id, rodzaj, rodzice, czas_ms, urzadzenie, zrodlo FROM zdarzenie WHERE id = ?', [id]), 'trescZdarzenia');
  return w ? { licznikId: tekst(w, 'licznik_id'), rodzaj: tekst(w, 'rodzaj'), rodzice: listaTekstow(w, 'rodzice'), czasMs: liczba(w, 'czas_ms'), urzadzenie: tekst(w, 'urzadzenie'), zrodlo: tekst(w, 'zrodlo') } : null;
}
/** Głowy grafu licznika (zdarzenia bez dziecka); wołane tylko przy rodzicu linii innym niż bieżąca głowa (przesunięcie rodzica, ADR-0035). */
export async function glowyLicznika(tx: PortBazy, licznikId: string): Promise<string[]> {
  const w = await wiersze(tx.all(
    `SELECT z.id FROM zdarzenie z WHERE z.licznik_id = ?
       AND NOT EXISTS (SELECT 1 FROM zdarzenie c, json_each(c.rodzice) j WHERE c.licznik_id = z.licznik_id AND j.value = z.id)`, [licznikId]), 'glowyLicznika');
  return w.map((r) => tekst(r, 'id'));
}
/**
 * Zdarzenia od rodzica (wyłącznie) do głowy (włącznie): przodkowie głowy po wszystkich rodzicach, bez rodzica i jego przodków (ADR-0035 reguła 4).
 * `poRodzicu` = null, gdy rodzic nie jest przodkiem głowy; `obcieto`, gdy przejście przekroczyło `maks` zdarzeń.
 */
export async function zdarzeniaPoRodzicu(tx: PortBazy, glowa: string, rodzic: string, maks: number): Promise<{ poRodzicu: { rodzaj: string; czasMs: number }[] | null; obcieto: boolean }> {
  const odwiedzone = new Set<string>([rodzic]);
  const kolejka = [glowa];
  const wynik: { rodzaj: string; czasMs: number }[] = [];
  let doszlismy = glowa === rodzic;
  while (kolejka.length > 0) {
    const id = kolejka.shift() ?? '';
    if (odwiedzone.has(id)) continue;
    odwiedzone.add(id);
    if (wynik.length >= maks) return { poRodzicu: wynik, obcieto: true };
    const [w] = await wiersze(tx.all('SELECT rodzaj, czas_ms, rodzice FROM zdarzenie WHERE id = ?', [id]), 'zdarzeniaPoRodzicu');
    if (!w) continue;
    wynik.push({ rodzaj: tekst(w, 'rodzaj'), czasMs: liczba(w, 'czas_ms') });
    for (const r of listaTekstow(w, 'rodzice')) {
      if (r === rodzic) doszlismy = true;
      else kolejka.push(r);
    }
  }
  return { poRodzicu: doszlismy ? wynik : null, obcieto: false };
}
/** Poprzednie +1 przed chwilą `przedMs` (wejście `ostatniPlus` przy scaleniu zdarzeń z opóźnieniem, ADR-0008 (6)). */
export async function ostatniPlusPrzed(tx: PortBazy, odDnia: string, przedMs: number): Promise<number | null> {
  const [w] = await wiersze(tx.all("SELECT max(czas_ms) AS m FROM zdarzenie WHERE dzien >= ? AND rodzaj = 'plus' AND czas_ms < ?", [odDnia, przedMs]), 'ostatniPlusPrzed');
  return w ? liczbaLubNull(w, 'm') : null;
}
export async function poczekalnia(tx: PortBazy, r: { id: string; dane: string; powod: 'brak_rodzica' | 'brak_encji'; zrodlo: 'ekran_blokady' | 'zegarek' | 'synchronizacja' | 'import'; terazMs: number }): Promise<void> {
  await tx.run(
    `INSERT INTO poczekalnia (id, rodzaj_rekordu, dane, powod, zrodlo, przyszlo_ms) VALUES (?, 'zdarzenie', ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET proby = proby + 1`, [r.id, r.dane, r.powod, r.zrodlo, r.terazMs]);
}

/** Wpisy poczekalni z ekranu blokady (EB1, P-1079): linia i liczba dotychczasowych prób; `dane` nieczytelne → pomijane (nie do odtworzenia). */
export async function poczekalniaEkranu(tx: PortBazy): Promise<{ id: string; dane: string; proby: number }[]> {
  const w = await wiersze(tx.all("SELECT id, dane, proby FROM poczekalnia WHERE zrodlo = 'ekran_blokady' AND rodzaj_rekordu = 'zdarzenie' ORDER BY przyszlo_ms, id"), 'poczekalniaEkranu');
  return w.map((r) => ({ id: tekst(r, 'id'), dane: tekst(r, 'dane'), proby: liczba(r, 'proby') }));
}
export async function usunZPoczekalni(tx: PortBazy, id: string): Promise<void> {
  await tx.run("DELETE FROM poczekalnia WHERE id = ? AND rodzaj_rekordu = 'zdarzenie'", [id]);
}
export async function przyszloPoczekalni(tx: PortBazy, id: string): Promise<number | null> {
  const [w] = await wiersze(tx.all('SELECT przyszlo_ms FROM poczekalnia WHERE id = ?', [id]), 'przyszloPoczekalni');
  return w ? liczba(w, 'przyszlo_ms') : null;
}
/** Czy linia dostała zastępczego rodzica po terminie poczekalni (EB1, P-1080): ślad w `blad` (`dziennik_rodzic_zastapiony`). */
export async function rodzicZastapiony(tx: PortBazy, id: string): Promise<boolean> {
  const [w] = await wiersze(tx.all("SELECT 1 AS n FROM blad WHERE kod = 'dziennik_rodzic_zastapiony' AND json_extract(szczegoly, '$.zdarzenie') = ? LIMIT 1", [id]), 'rodzicZastapiony');
  return w !== undefined;
}

/** Rzędy części: suma nieusuniętych liczników rzędów (jak r_i w RD-14/RD-15); cel drugiej części pary bez celu (BR-PRJ-014 S1, S3). */
export async function rzedyCzesci(baza: PortBazy, czescId: string): Promise<number> {
  const [r] = await wiersze(baza.all("SELECT coalesce(sum(wartosc), 0) AS n FROM licznik WHERE czesc_id = ? AND rodzaj = 'rzedy' AND usunieto_ms IS NULL", [czescId]), 'rzedyCzesci');
  return r ? liczba(r, 'n') : 0;
}
/** Cel części: własny albo — w części pary bez celu — rzędy pierwszej (`celZPary`, BR-PRJ-014 S1, S3; P-199 Q2a). */
export async function celCzesci(baza: PortBazy, w: { cel: number | null; paraZ: string | null }): Promise<number | null> {
  return celZPary({ ...w, rzedyPary: w.cel === null && w.paraZ !== null ? await rzedyCzesci(baza, w.paraZ) : 0 });
}
/** Licznik całości części na ekranie licznika (BR-LIC-018/S1): `licznikCalosci` z domeny na nieusuniętych licznikach części (P-199 Q1a). */
export async function caloscCzesci(baza: PortBazy, czescId: string): Promise<number | null> {
  const w = await wiersze(baza.all('SELECT id, rodzaj, wartosc FROM licznik WHERE czesc_id = ? AND usunieto_ms IS NULL', [czescId]), 'caloscCzesci');
  return licznikCalosci(w.map((r) => ({ id: tekst(r, 'id'), czescId, rodzaj: tekst(r, 'rodzaj') === 'oczka' ? 'oczka' : 'rzedy', wartosc: liczba(r, 'wartosc') })), czescId);
}

/**
 * Znaczenie dla nowego licznika w projekcie (ZM-21, P-1090 (1)): znaczenie licznika projektu z najnowszym zdarzeniem (`czas_ms`, P-1115);
 * projekt bez zdarzeń → ZNACZENIE_NOWEGO_LICZNIKA. Kosz nie liczy się jako „ostatnio używany”.
 * Licznik oczek nie ma rzędu w robocie (BR-LIC-006, F-04): zawsze `skonczone` (FX2 R3, KO-253).
 */
export async function znaczenieNowegoLicznika(tx: PortBazy, projektId: string, rodzaj = 'rzedy'): Promise<'skonczone' | 'w_trakcie'> {
  if (rodzaj === 'oczka') return 'skonczone';
  const [w] = await wiersze(tx.all(
    `SELECT l.znaczenie FROM licznik l JOIN czesc c ON c.id = l.czesc_id JOIN zdarzenie z ON z.licznik_id = l.id
      WHERE c.projekt_id = ? AND l.usunieto_ms IS NULL AND c.usunieto_ms IS NULL ORDER BY z.czas_ms DESC, z.id DESC LIMIT 1`, [projektId]), 'znaczenieNowegoLicznika');
  const z = w ? tekst(w, 'znaczenie') : null;
  return z === 'skonczone' || z === 'w_trakcie' ? z : ZNACZENIE_NOWEGO_LICZNIKA;
}
