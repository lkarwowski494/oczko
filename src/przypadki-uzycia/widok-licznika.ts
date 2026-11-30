// Model odczytu ekranu licznika (design-spec „Licznik”, F-49, BR-LIC-001, P-065, RD-13, RD-15, RD-17, BR-PRJ-014): same dane, bez tekstów.
// Formatowanie (miesiąc, godzina, etykieta projektu roboczego przez t(), P-126 (1b)) robi kompozycja ekranu. Odczyt w kolejce: widzi zapisy zlecone wcześniej.
import type { Wynik } from '../domena/bledy';
import { celCofnieciaIndeks, cofnieteId } from '../domena/cofniecie';
import { powtorzenieLicznika } from '../domena/licznik';
import { czytajMiejsce, type MiejsceZapisane } from '../domena/miejsce';
import { mozeZaczacDzien, wznowienieLimitu } from '../domena/limit';
import { planPrzypomnien, przypomnienieChwili, type PlanPrzypomnienia } from '../domena/przypomnienia';
import { dodaniaPosiedzenia, posiedzenie } from '../domena/posiedzenie';
import { serieStukniec, stukniecia, type ZdarzenieStukniecia } from '../domena/stukniecia';
import type { PortBazy } from '../domena/porty';
import type { ZrodloZdarzenia } from '../domena/stany';
import { STRAZNIK_OKNO_S, STRAZNIK_SERIA_ZDARZEN } from '../konfiguracja';
import { dzienProjektu } from '../dane/repozytoria/kalendarz';
import { caloscCzesci, celCzesci, dniLimituMiesiaca, ostatniPlus } from '../dane/repozytoria/liczniki';
import { odczytajUstawienie, zapiszUstawienie } from '../dane/repozytoria/ustawienia';
import { liczba, liczbaLubNull, listaTekstow, tekst, tekstLubNull, wiersze } from '../dane/repozytoria/wiersze';
import { dodajDni } from './daty';
import { blad, operacjaZapisu, OK } from './zapis';
import type { RodzajLicznika } from './licznik';
import type { Zaleznosci } from './zaleznosci';

export type WidokLicznika = {
  licznikId: string;
  projektId: string;
  czescId: string;
  projekt: { nazwa: string; nienazwany: boolean; utworzonoMs: number; notatka: string };
  czesc: { nazwa: string; cel: number | null };
  nazwa: string;                        // nazwa licznika (powtórzenie, RD-12)
  /** Rodzaj licznika (BR-LIC-006): licznik oczek ma inny ekran niż licznik rzędów (07-jakosc-025). */
  rodzaj: 'rzedy' | 'oczka';
  wartosc: number;
  glowa: string | null;
  znaczenie: 'skonczone' | 'w_trakcie';
  zablokowany: boolean;
  /** ZM-24: ile dodaje jedno stuknięcie (`licznik.krok`, CHECK 1 albo 2). */
  krok: 1 | 2;
  /** ZM-30 (ADR-0039): cel liczby oczek (`licznik.cel_oczek`, CHECK NULL albo ≥ 1); null = brak celu. Porównanie z wartością liczy domena (`stanCelu`). */
  celOczek: number | null;
  /** ZM-25 (U7 A): czas ostatniego zdarzenia licznika (null bez zdarzeń) i stoper projektu wstrzymany (podpowiedź +1 nie pojawia się przy pauzie). */
  ostatniaZmianaMs: number | null;
  stoperWstrzymany: boolean;
  /** Pas rzędu w robocie (RD-13, P-161: skończone + 1 w obu trybach) z `przypomnienieChwili`; `nastepny` = kolejny rząd tego planu. */
  przypomnienie: { tekst: string; ktory: number; razy: number; nastepny: number | null } | null;
  /** Plany przypomnień licznika — do sygnału przy zmianie (`sygnalZmiany`, RD-13-W20–W25) w kompozycji. */
  plany: (PlanPrzypomnienia & { id: string; tekst: string })[];
  powtorzenie: { numer: number; rzadW: number; dlugosc: number } | null;
  /** Kreski posiedzenia (domena/posiedzenie.ts): od startu stopera albo +1 bez przerwy ≥ PRZERWA_NOWEGO_DNIA_MS; zostają do następnego +1. */
  sesja: { rzedy: number; odMs: number } | null;
  limit: 'zawczasu' | 'ostatni-darmowy' | 'brak';
  dzis: string;
  wznowienie: string;
  /** Seria RD-17 na końcu historii (pytanie „Undo n rows”): od pierwszego zdarzenia serii, `ile` dodań w `sekundy` s. */
  seria: { ile: number; sekundy: number; odZdarzeniaId: string; zrodlo: ZrodloZdarzenia; odMs: number } | null;
  blizniak: { rzad: number; notatka: string | null; przypomnienie: string | null } | null;
  celDnia: number | null;
  /** Rzędy zrobione dziś na częściach z celem (Z_teraz − Z_przed, RD-15); null bez terminu projektu. Punkt odniesienia sygnału „cel dnia osiągnięty” (F-48). */
  zrobioneDzis: number | null;
  /** Całość części dla licznika sekcji (BR-LIC-018/S1, `caloscCzesci`); null bez sekcji. */
  calosc: number | null;
};

const OKNO_SESJI = 200; // ostatnie zdarzenia czytane dla kresek i strażnika (posiedzenie dłuższe niż 200 rzędów pokazuje 200)

type Plus = { id: string; czasMs: number; zrodlo: ZrodloZdarzenia; rodzice: string[]; urzadzenie: string };
type OstatnieZdarzenia = { dodania: Plus[]; plusMinus: Array<{ rodzaj: 'plus' | 'minus'; czasMs: number }> };
/** Ostatnie zdarzenia licznika bez cofniętych, od najnowszego: `dodania` = tylko +1 (seria), `plusMinus` = +1 i −1 (kreski posiedzenia, [04-studio-projektowe-571]). */
async function ostatnieZdarzenia(tx: PortBazy, licznikId: string): Promise<OstatnieZdarzenia> {
  const r = await wiersze(tx.all('SELECT id, rodzaj, cofa, rodzice, czas_ms, zrodlo, urzadzenie FROM zdarzenie WHERE licznik_id = ? ORDER BY czas_ms DESC, rowid DESC LIMIT ?', [licznikId, OKNO_SESJI]), 'widokLicznika');
  const cofniete = new Set(r.flatMap((w) => listaTekstow(w, 'cofa')));
  const zywe = r.filter((w) => !cofniete.has(tekst(w, 'id')));
  return {
    dodania: zywe.filter((w) => tekst(w, 'rodzaj') === 'plus')
      .map((w) => ({ id: tekst(w, 'id'), czasMs: liczba(w, 'czas_ms'), zrodlo: tekst(w, 'zrodlo') as ZrodloZdarzenia, rodzice: listaTekstow(w, 'rodzice'), urzadzenie: tekst(w, 'urzadzenie') })),
    plusMinus: zywe.flatMap((w) => { const rodzaj = tekst(w, 'rodzaj'); return rodzaj === 'plus' || rodzaj === 'minus' ? [{ rodzaj, czasMs: liczba(w, 'czas_ms') } as const] : []; }),
  };
}
/** Dodania +1 nieobjęte cofnięciem, od najnowszego (seria, F-47). */
const ostatnieDodania = async (tx: PortBazy, licznikId: string): Promise<Plus[]> => (await ostatnieZdarzenia(tx, licznikId)).dodania;
/** Ostatnia sesja stopera projektu (granica posiedzenia, design-spec:242); null bez sesji. */
async function ostatniStoper(tx: PortBazy, projektId: string): Promise<{ startMs: number; koniecMs: number | null } | null> {
  const [r] = await wiersze(tx.all('SELECT start_ms, koniec_ms FROM sesja WHERE projekt_id = ? ORDER BY start_ms DESC LIMIT 1', [projektId]), 'widokLicznika');
  return r ? { startMs: liczba(r, 'start_ms'), koniecMs: liczbaLubNull(r, 'koniec_ms') } : null;
}
/**
 * Pytanie o serię tylko, gdy seria kończy się ostatnim dodaniem i nic po nim nie zmieniło licznika (cofnięcie serii na końcu historii, F-47).
 * ZM-24 (ADR-0036, SE): strażnik liczy STUKNIĘCIA (`stukniecia` grupuje zdarzenia „+2” jednego dotknięcia), nie zdarzenia: seria = `STRAZNIK_SERIA_ZDARZEN` stuknięć w oknie,
 * `ile` = suma kroków (rzędy w banerze), cofnięcie obejmuje wszystkie zdarzenia serii. Oczka bez serii (RD-17, ER-24, BR-LIC-019/S3).
 * Przy kroku 1 każde zdarzenie jest osobnym stuknięciem: grupowanie po tym samym czasie (heurystyka kroku „+2”) nie może skleić dwóch szybkich „+1”.
 */
function seria(dodania: readonly Plus[], glowa: string | null, rodzajLicznika: RodzajLicznika, oknoS: number, krok: 1 | 2): WidokLicznika['seria'] {
  if (dodania.length === 0 || dodania[0]?.id !== glowa || rodzajLicznika === 'oczka') return null;
  const rosnaco = [...dodania].reverse();
  const wejscie: ZdarzenieStukniecia[] = rosnaco.map((d) => ({ id: d.id, rodzaj: 'plus', czasMs: d.czasMs, rodzice: d.rodzice, zrodlo: d.zrodlo, urzadzenie: d.urzadzenie }));
  const grupy = krok === 2 ? stukniecia(wejscie) : wejscie.map((z) => ({ ids: [z.id], krok: 1, czasMs: z.czasMs, zrodlo: z.zrodlo, rodzaj: z.rodzaj }));
  const ostatnia = serieStukniec(grupy, { seria: STRAZNIK_SERIA_ZDARZEN, oknoS }).find((x) => x.ids[x.ids.length - 1] === glowa);
  const pierwsza = ostatnia && rosnaco.find((d) => d.id === ostatnia.ids[0]);
  const koniec = ostatnia && rosnaco.find((d) => d.id === glowa);
  if (!ostatnia || !pierwsza || !koniec) return null;
  return { ile: ostatnia.rzedy, sekundy: Math.max(1, Math.round((koniec.czasMs - pierwsza.czasMs) / 1000)), odZdarzeniaId: ostatnia.ids[0] ?? pierwsza.id, zrodlo: ostatnia.zrodlo as ZrodloZdarzenia, odMs: pierwsza.czasMs };
}
async function plany(tx: PortBazy, licznikId: string): Promise<WidokLicznika['plany']> {
  return (await wiersze(tx.all('SELECT id, od_rzedu, co_n, razy, tekst FROM przypomnienie WHERE licznik_id = ? ORDER BY od_rzedu, id', [licznikId]), 'widokLicznika'))
    .map((p) => ({ id: tekst(p, 'id'), od: liczba(p, 'od_rzedu'), co: liczba(p, 'co_n'), razy: liczba(p, 'razy'), tekst: tekst(p, 'tekst') }));
}
/** Pierwszy plan z pasem na rzędzie w robocie (skończone + 1); stan bez sygnału (P-161 Q2a, Q3). */
function pas(lista: WidokLicznika['plany'], skonczone: number, tryb: 'skonczone' | 'w_trakcie'): WidokLicznika['przypomnienie'] {
  for (const p of lista) {
    const c = przypomnienieChwili(skonczone, tryb, p);
    if (!c.ok || c.wartosc.k === null) continue;
    const rzedy = planPrzypomnien(p);
    return { tekst: p.tekst, ktory: c.wartosc.k, razy: p.razy, nastepny: rzedy.ok ? rzedy.wartosc[c.wartosc.k] ?? null : null };
  }
  return null;
}
async function blizniak(tx: PortBazy, paraZ: string | null, rzad: number): Promise<WidokLicznika['blizniak']> {
  if (!paraZ) return null;
  const [l] = await wiersze(tx.all("SELECT l.id FROM licznik l JOIN czesc c ON c.id = l.czesc_id WHERE l.czesc_id = ? AND l.rodzaj = 'rzedy' AND l.usunieto_ms IS NULL AND c.usunieto_ms IS NULL ORDER BY l.kolejnosc LIMIT 1", [paraZ]), 'widokLicznika');
  if (!l) return null;
  const id = tekst(l, 'id');
  const [n] = await wiersze(tx.all('SELECT tekst FROM notatka_rzedu WHERE licznik_id = ? AND rzad = ? ORDER BY zmieniono_ms DESC LIMIT 1', [id, rzad]), 'widokLicznika');
  const p = pas(await plany(tx, id), rzad - 1, 'skonczone');
  return n || p ? { rzad, notatka: n ? tekst(n, 'tekst') : null, przypomnienie: p ? p.tekst : null } : null;
}

/** RD-12 przez funkcję domeny (r = liczba pokazana na liczniku, BR-LIC-012); brak długości albo błąd danych → bez powtórzenia. */
function powtorzenieWidoku(skonczone: number, znaczenie: 'skonczone' | 'w_trakcie', dlugosc: number | null): WidokLicznika['powtorzenie'] {
  if (dlugosc === null) return null;
  const p = powtorzenieLicznika(skonczone, znaczenie, dlugosc);
  return p.ok ? { numer: p.wartosc.powtorzenie, rzadW: p.wartosc.rzadW, dlugosc } : null;
}

/** Stan ekranu licznika `licznikId`; licznik w koszu albo nieistniejący → `bledne_dane` (kompozycja otwiera wtedy listę projektów, F-49). */
export function widokLicznika(z: Zaleznosci, w: { licznikId: string }): Promise<Wynik<WidokLicznika>> {
  return operacjaZapisu(z, 'widokLicznika', async (tx, teraz, chwila) => {
    const [r] = await wiersze(tx.all(
      `SELECT l.id, l.nazwa, l.rodzaj, l.wartosc, l.glowa, l.znaczenie, l.zablokowany, l.krok, l.cel_oczek, l.dlugosc_powtorzenia, c.id AS czesc_id, c.nazwa AS czesc, c.cel_rzedow, c.para_z,
              p.id AS projekt_id, p.nazwa AS projekt, p.nienazwany, p.utworzono_ms, p.notatka, p.termin_dzien
         FROM licznik l JOIN czesc c ON c.id = l.czesc_id JOIN projekt p ON p.id = c.projekt_id
        WHERE l.id = ? AND l.usunieto_ms IS NULL AND c.usunieto_ms IS NULL AND p.usunieto_ms IS NULL`, [w.licznikId]), 'widokLicznika');
    if (!r) return blad('bledne_dane');
    const wartosc = liczba(r, 'wartosc'), glowa = tekstLubNull(r, 'glowa'), dzis = chwila.dzien;
    const { dodania, plusMinus } = await ostatnieZdarzenia(tx, w.licznikId);
    const zaw = mozeZaczacDzien({ dni: await dniLimituMiesiaca(tx, dzis.slice(0, 7)), dzis, teraz, ostatniPlus: await ostatniPlus(tx, dodajDni(dzis, -2)), pro: z.pro() });
    const dl = liczbaLubNull(r, 'dlugosc_powtorzenia');
    const znaczenie = tekst(r, 'znaczenie') === 'w_trakcie' ? 'w_trakcie' : 'skonczone';
    const [oz] = await wiersze(tx.all('SELECT MAX(czas_ms) AS c FROM zdarzenie WHERE licznik_id = ?', [w.licznikId]), 'widokLicznika');
    const ostatniaZmiana = oz && typeof oz.c === 'number' ? oz.c : null;
    const [st] = await wiersze(tx.all('SELECT stan FROM sesja WHERE projekt_id = ? ORDER BY start_ms DESC LIMIT 1', [tekst(r, 'projekt_id')]), 'widokLicznika');
    const stoperWstrzymany = st ? tekst(st, 'stan') === 'wstrzymana' : false;
    const lista = await plany(tx, w.licznikId);
    const termin = tekstLubNull(r, 'termin_dzien');
    const dzien = termin ? await dzienProjektu(tx, tekst(r, 'projekt_id'), termin, dzis) : null;
    const cel = dzien ? dzien.cel : null;
    return {
      ok: true,
      wartosc: {
        licznikId: w.licznikId, projektId: tekst(r, 'projekt_id'), czescId: tekst(r, 'czesc_id'),
        projekt: { nazwa: tekst(r, 'projekt'), nienazwany: liczba(r, 'nienazwany') === 1, utworzonoMs: liczba(r, 'utworzono_ms'), notatka: tekst(r, 'notatka') },
        czesc: { nazwa: tekst(r, 'czesc'), cel: await celCzesci(tx, { cel: liczbaLubNull(r, 'cel_rzedow'), paraZ: tekstLubNull(r, 'para_z') }) }, // BR-PRJ-014 S1, S3
        nazwa: tekst(r, 'nazwa'), rodzaj: tekst(r, 'rodzaj') === 'oczka' ? 'oczka' : 'rzedy', wartosc, glowa,
        znaczenie,
        krok: liczba(r, 'krok') === 2 ? 2 : 1, // CHECK (krok IN (1, 2))
        celOczek: liczbaLubNull(r, 'cel_oczek'), // brak zostaje brakiem (NULL), CHECK ≥ 1
        ostatniaZmianaMs: ostatniaZmiana,
        stoperWstrzymany,
        zablokowany: liczba(r, 'zablokowany') === 1,
        przypomnienie: pas(lista, wartosc, znaczenie),
        plany: lista,
        powtorzenie: powtorzenieWidoku(wartosc, znaczenie, dl), // RD-12 z wyborem r w domenie (07-jakosc-020)
        sesja: posiedzenie({ dodaniaMs: dodaniaPosiedzenia(plusMinus), stoper: await ostatniStoper(tx, tekst(r, 'projekt_id')) }),
        limit: zaw.limitZawczasu ? 'zawczasu' : zaw.ostatniDarmowy ? 'ostatni-darmowy' : 'brak',
        dzis, wznowienie: wznowienieLimitu({ dzis }),
        seria: seria(dodania, glowa, tekst(r, 'rodzaj') === 'oczka' ? 'oczka' : 'rzedy', z.straznikOknoS ?? STRAZNIK_OKNO_S, liczba(r, 'krok') === 2 ? 2 : 1),
        blizniak: await blizniak(tx, tekstLubNull(r, 'para_z'), wartosc + 1),
        celDnia: cel && cel.rodzaj === 'cel' ? cel.rzedy : null,
        zrobioneDzis: dzien ? dzien.zrobioneDzis : null,
        calosc: await caloscCzesci(tx, tekst(r, 'czesc_id')),
      },
    };
  });
}

export type MiejsceLicznika = MiejsceZapisane; // wzor: ostatni wzór (partia 6, P-246); ekran 'wzor' + strona/powiekszenie: 07-jakosc-006
/** F-49: ostatni licznik z `ostatnie_miejsce`; brak klucza → null; wskazanie na licznik w koszu → klucz usunięty, null (moduly.md:238). */
export function biezacyLicznik(z: Zaleznosci): Promise<Wynik<string | null>> {
  return operacjaZapisu(z, 'biezacyLicznik', async (tx) => {
    const m = czytajMiejsce(await odczytajUstawienie(tx, 'ostatnie_miejsce')); // ekran 'licznik' albo 'wzor' (07-jakosc-006): licznik ten sam
    if (!m) return { ok: true, wartosc: null };
    const [l] = await wiersze(tx.all(
      `SELECT l.id FROM licznik l JOIN czesc c ON c.id = l.czesc_id JOIN projekt p ON p.id = c.projekt_id
        WHERE l.id = ? AND l.usunieto_ms IS NULL AND c.usunieto_ms IS NULL AND p.usunieto_ms IS NULL`, [m.id]), 'biezacyLicznik');
    if (!l) {
      await tx.run("DELETE FROM ustawienie WHERE klucz = 'ostatnie_miejsce'");
      return { ok: true, wartosc: null };
    }
    return { ok: true, wartosc: m.id };
  });
}
export function zapamietajLicznik(z: Zaleznosci, w: { licznikId: string }): Promise<Wynik<void>> {
  return operacjaZapisu(z, 'ostatnieMiejsce', async (tx, teraz) => {
    const m = czytajMiejsce(await odczytajUstawienie(tx, 'ostatnie_miejsce')); // partia 6: ostatni wzór zostaje (wzorDoOtwarcia sprawdza projekt); 006: razem z pozycją
    const { wzor, strona, powiekszenie } = m ?? {};
    await zapiszUstawienie(tx, 'ostatnie_miejsce', { ekran: 'licznik', id: w.licznikId, ...(wzor ? { wzor } : {}), ...(strona !== undefined ? { strona } : {}), ...(powiekszenie !== undefined ? { powiekszenie } : {}) }, teraz);
    return OK;
  });
}

export type WpisHistoriiLicznika = {
  id: string; czasMs: number; z: number; na: number; rodzaj: 'plus' | 'minus' | 'wpisanie' | 'zerowanie' | 'cofniecie' | 'rozstrzygniecie';
  /** Zmiana cofnięta późniejszym cofnięciem (znacznik „Undone”, BR-LIC-003/S3). */
  cofniety: boolean;
  /** Dokładnie jeden wpis ma „Undo”: ostatnia zmiana, która nie jest cofnięta (07-jakosc-021). */
  mozeCofnac: boolean;
  /** Seria RD-17 na końcu historii jako jeden wpis (BR-LIC-003/S2): `z` = wartość przed serią, `na` = po niej; cofa ją `cofnijSerie`. */
  seria: { ile: number; sekundy: number; odZdarzeniaId: string } | null;
};
/** Historia licznika (F-02, BR-LIC-003): od najnowszej zmiany; `z` = wartość po zdarzeniu-rodzicu (brak rodzica = 0, historia liniowa w aplikacji). */
export function historiaLicznika(z: Zaleznosci, w: { licznikId: string; limit?: number }): Promise<Wynik<WpisHistoriiLicznika[]>> {
  const limit = w.limit ?? 50;
  return operacjaZapisu(z, 'historiaLicznika', async (tx) => {
    const r = await wiersze(tx.all(
      `SELECT z.id, z.rodzaj, z.wartosc_po, z.czas_ms, z.cofa, (SELECT p.wartosc_po FROM zdarzenie p WHERE p.id = json_extract(z.rodzice, '$[0]')) AS przed
         FROM zdarzenie z WHERE z.licznik_id = ? ORDER BY z.czas_ms DESC, z.rowid DESC LIMIT ?`, [w.licznikId, Math.max(limit, OKNO_SESJI)]), 'historiaLicznika');
    const zdarzenia = r.map((x) => ({ id: tekst(x, 'id'), rodzaj: tekst(x, 'rodzaj'), cofa: listaTekstow(x, 'cofa') }));
    const cofniete = cofnieteId(zdarzenia), cel = celCofnieciaIndeks(zdarzenia);
    const wpisy: WpisHistoriiLicznika[] = r.map((x, i) => ({
      id: tekst(x, 'id'), czasMs: liczba(x, 'czas_ms'), z: liczbaLubNull(x, 'przed') ?? 0, na: liczba(x, 'wartosc_po'), rodzaj: tekst(x, 'rodzaj') as WpisHistoriiLicznika['rodzaj'],
      cofniety: cofniete.has(tekst(x, 'id')), mozeCofnac: i === cel, seria: null,
    }));
    // Seria na końcu historii (nic po niej nie zmieniło licznika) to jeden wpis z „Undo n rows” (BR-LIC-003/S2, design-spec 021).
    const [l] = cel === 0 ? await wiersze(tx.all('SELECT glowa, rodzaj, krok FROM licznik WHERE id = ?', [w.licznikId]), 'historiaLicznika') : [];
    const ser = l ? seria(await ostatnieDodania(tx, w.licznikId), tekstLubNull(l, 'glowa'), tekst(l, 'rodzaj') === 'oczka' ? 'oczka' : 'rzedy', z.straznikOknoS ?? STRAZNIK_OKNO_S, liczba(l, 'krok') === 2 ? 2 : 1) : null;
    const k = ser ? wpisy.findIndex((x) => x.id === ser.odZdarzeniaId) : -1;
    const wynik = ser && k > 0 ? [{ ...wpisy[0], z: wpisy[k].z, seria: ser }, ...wpisy.slice(k + 1)] : wpisy;
    return { ok: true, wartosc: wynik.slice(0, limit) };
  });
}
