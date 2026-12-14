// PU-374 (katalog przypadków użycia; okno systemowe i VoiceOver: PU-373, F).
// Test oczekujący (DS-02): miejsce, opóźnienie i anulowanie drugiego momentu prośby o ocenę — testy ekranu a–g z `docs/design/1-0-4.md` „Dla 07”
// (P-1250, P-1251; BR-DAN-012/S5, S9, S10, S11). Rola 07 (JK7, KO-287, 2026-12-14); rola 08 przenosi go do tests/ekrany/ w commicie, który go zazielenia.
// KSZTAŁT JEST PROPOZYCJĄ 07: `design/1-0-4.md` mówi tylko „funkcja zwraca anulowanie, wzór Trening `onSummaryShown`”, bez sygnatury, a rola 07 nie pisze kodu aplikacji.
// Moduł `src/ekrany/prosba-wizyty.ts`, `utworzWizyteProsby({ popros })` → obiekt wizyty; logika wizyty, czasu i anulowania bez Reacta i bez zegara systemowego
// (jest fake timers), cienkie podpięcie do zakładek (`app/(zakladki)/_layout.tsx`) i do AppState dopisuje 08. 08 może zmienić nazwę i kształt, jeśli zmieni te testy tak,
// by żadna asercja nie osłabła, i zapisze powód w commicie. `popros` = wywołanie przypadku użycia `prosbaNaSpokojnymEkranie` (tests/akceptacja/dane/prosba-drugi-moment-przypadek.test.ts);
// koordynator wizyty nie zna warunków danych (próg dni, limit, wersja) — to bramka.
// Wyrocznia: decyzje P-1250 i P-1251 (opóźnienie z parametru OPOZNIENIE_PROSBY_MS, nie z liczby; test sprawdza zachowanie względem parametru), tabele „Ekrany i stany zakazane”
// i „Anulowanie” w docs/design/1-0-4.md; zasada „jedna próba na wizytę” i „anulowana próba zużywa próbę wizyty” (P-1250 (3)).
// Czerwień z właściwego powodu: bez modułu każdy przypadek pada na znaczniku NIEZAIMPLEMENTOWANE.
import { OPOZNIENIE_PROSBY_MS } from '../../src/konfiguracja';
import { niezaimplementowane } from '../../src/domena/zaslepka';

type EkranProsby = 'dzis' | 'licznik' | 'wzor' | 'projekty' | 'historia' | 'szczegol-projektu' | 'stoper' | 'narzedzia' | 'ustawienia' | 'oferta-pro' | 'sesje' | 'korekta-sesji' | 'ostatnio-usuniete';
type StanEkranu = 'typowy' | 'pusty' | 'ladowanie' | 'blad' | 'ostrzezenie' | 'import-w-toku' | 'synchronizacja-w-toku';
type ZdarzenieEkranu = 'przewijanie' | 'zmiana-miesiaca' | 'arkusz' | 'menu' | 'okno' | 'alert';
interface Wizyta {
  naPierwszyPlan(): void;                                                       // aplikacja na pierwszym planie: początek wizyty (zeruje znaczniki)
  wTlo(): void;                                                                 // tło albo blokada ekranu
  ekranWidoczny(w: { ekran: EkranProsby; stan: StanEkranu; palcem: boolean }): void; // zmiana widocznego ekranu; palcem = świadome przełączenie zakładki
  stan(s: StanEkranu): void;                                                    // zmiana stanu ekranu widocznego
  zdarzenie(z: ZdarzenieEkranu): void;                                          // zdarzenia na ekranie widocznym
  oknoUczciweZasady(): void;                                                    // okno „Uczciwe zasady” pokazane w tej wizycie (dowolna zakładka)
}
type Utworz = (o: { popros: () => void | Promise<void> }) => Wizyta;
// Brak modułu (przed kodem 08) to znacznik, nie błąd importu: ładowanie przez try/catch, tylko MODULE_NOT_FOUND tego pliku jest połykane.
const wczytaj = (): { utworzWizyteProsby?: Utworz } => {
  try { return jest.requireActual('../../src/ekrany/prosba-wizyty'); } catch (e) {
    if ((e as { code?: string }).code === 'MODULE_NOT_FOUND' && String((e as Error).message).includes('prosba-wizyty')) return {};
    throw e;
  }
};
const modul = wczytaj();
const utworzWizyteProsby: Utworz = modul.utworzWizyteProsby ?? (() => niezaimplementowane('P-1250 utworzWizyteProsby'));

const BAZOWE: EkranProsby[] = ['projekty', 'historia'];
let popros: jest.Mock;
let wizyta: Wizyta;
beforeEach(() => {
  jest.useFakeTimers();
  popros = jest.fn();
  wizyta = utworzWizyteProsby({ popros });
  wizyta.naPierwszyPlan();
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });
const czekaj = (ms: number) => jest.advanceTimersByTime(ms);
const palcem = (ekran: EkranProsby, stan: StanEkranu = 'typowy') => wizyta.ekranWidoczny({ ekran, stan, palcem: true });

// PU-374: scenariusze drugiego momentu prośby o ocenę (katalog przypadków użycia).
describe('BR-DAN-012/S5 P-1250 (a): wejście palcem na Projekty albo Historię → jedno wywołanie po OPOZNIENIE_PROSBY_MS', () => {
  test.each(BAZOWE)('BR-DAN-012/S5 P-1250 (a): %s w stanie typowym — 0 wywołań tuż przed opóźnieniem, 1 po nim', (ekran) => {
    palcem(ekran);
    czekaj(OPOZNIENIE_PROSBY_MS - 1);
    expect(popros).not.toHaveBeenCalled();
    czekaj(1);
    expect(popros).toHaveBeenCalledTimes(1);
    czekaj(10 * OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(1);
  });

  test('BR-DAN-012/S5 P-1250 (f): przewijanie listy i zmiana miesiąca w kalendarzu nie anulują (osoba ogląda własną pracę)', () => {
    palcem('historia');
    czekaj(OPOZNIENIE_PROSBY_MS / 4);
    wizyta.zdarzenie('przewijanie');
    czekaj(OPOZNIENIE_PROSBY_MS / 4);
    wizyta.zdarzenie('zmiana-miesiaca');
    czekaj(OPOZNIENIE_PROSBY_MS / 2);
    expect(popros).toHaveBeenCalledTimes(1);
  });
});

describe('BR-DAN-012/S11 P-1250 (b): wyjście przed opóźnieniem anuluje i zużywa próbę wizyty', () => {
  test.each([
    ['przełączenie na inną zakładkę', () => palcem('narzedzia')],
    ['wejście w szczegół projektu', () => wizyta.ekranWidoczny({ ekran: 'szczegol-projektu', stan: 'typowy', palcem: false })],
    ['wejście w sesje (podekran Historii)', () => wizyta.ekranWidoczny({ ekran: 'sesje', stan: 'typowy', palcem: false })],
    ['wejście w „Ostatnio usunięte”', () => wizyta.ekranWidoczny({ ekran: 'ostatnio-usuniete', stan: 'typowy', palcem: false })],
  ])('BR-DAN-012/S11 P-1250 (b): %s przed końcem opóźnienia → 0 wywołań i brak ponowienia w tej wizycie', (_nazwa, wyjdz) => {
    palcem('projekty');
    czekaj(OPOZNIENIE_PROSBY_MS - 1);
    wyjdz();
    czekaj(OPOZNIENIE_PROSBY_MS);
    palcem('historia'); // ponowne wejście w tej samej wizycie: próba już zużyta
    czekaj(OPOZNIENIE_PROSBY_MS + 1);
    expect(popros).not.toHaveBeenCalled();
  });

  test.each(['arkusz', 'menu', 'okno', 'alert'] as const)('BR-DAN-012/S11 P-1250: %s otwarty w trakcie opóźnienia → 0 wywołań (także systemowy alert, np. zgoda na powiadomienia)', (z) => {
    palcem('projekty');
    czekaj(OPOZNIENIE_PROSBY_MS / 2);
    wizyta.zdarzenie(z);
    czekaj(2 * OPOZNIENIE_PROSBY_MS);
    expect(popros).not.toHaveBeenCalled();
  });

  test('BR-DAN-012/S11 P-1250: tło albo blokada ekranu w trakcie opóźnienia → 0 wywołań; powrót na pierwszy plan nie wznawia ani nie startuje licznika', () => {
    palcem('projekty');
    czekaj(OPOZNIENIE_PROSBY_MS / 2);
    wizyta.wTlo();
    czekaj(2 * OPOZNIENIE_PROSBY_MS);
    wizyta.naPierwszyPlan(); // powrót z tła na ekran Projekty: nie jest wejściem
    czekaj(2 * OPOZNIENIE_PROSBY_MS);
    expect(popros).not.toHaveBeenCalled();
  });

  test('BR-DAN-012/S11 P-1250: stan ekranu wychodzi z typowego w trakcie opóźnienia (błąd zapisu, import w toku) → 0 wywołań', () => {
    for (const stan of ['blad', 'import-w-toku', 'synchronizacja-w-toku', 'ladowanie'] as const) {
      popros.mockClear();
      wizyta = utworzWizyteProsby({ popros });
      wizyta.naPierwszyPlan();
      palcem('historia');
      czekaj(OPOZNIENIE_PROSBY_MS / 2);
      wizyta.stan(stan);
      czekaj(2 * OPOZNIENIE_PROSBY_MS);
      expect(popros).not.toHaveBeenCalled();
    }
  });

  test('BR-DAN-012/S11 P-1250: po anulowaniu nie zostaje żaden licznik czasu (brak wywołania z opóźnieniem po powrocie na ekran)', () => {
    palcem('projekty');
    wizyta.zdarzenie('arkusz');
    expect(jest.getTimerCount()).toBe(0);
  });
});

describe('BR-DAN-012/S9 P-1250 (c): ekrany i wejścia, na których prośba nie pada nigdy', () => {
  test.each(['dzis', 'licznik', 'wzor', 'szczegol-projektu', 'stoper', 'narzedzia', 'ustawienia', 'oferta-pro', 'sesje', 'korekta-sesji', 'ostatnio-usuniete'] as EkranProsby[])(
    'BR-DAN-012/S9 P-1250 (c): ekran „%s” (także po przełączeniu palcem) → 0 wywołań', (ekran) => {
      palcem(ekran);
      czekaj(10 * OPOZNIENIE_PROSBY_MS);
      expect(popros).not.toHaveBeenCalled();
    });

  test.each(BAZOWE)('BR-DAN-012/S9 P-1250 (c): powrót z tła na %s i powrót przyciskiem „‹ Projekty” / „Wybierz projekt ›” (palcem: false) nie są wejściem → 0 wywołań', (ekran) => {
    wizyta.ekranWidoczny({ ekran, stan: 'typowy', palcem: false });
    czekaj(10 * OPOZNIENIE_PROSBY_MS);
    wizyta.wTlo();
    wizyta.naPierwszyPlan();
    czekaj(10 * OPOZNIENIE_PROSBY_MS);
    expect(popros).not.toHaveBeenCalled();
  });

  test('BR-DAN-012/S9 P-1250 (c): nie-wejście nie zużywa próby wizyty — późniejsze świadome przełączenie palcem w tej samej wizycie prosi', () => {
    wizyta.ekranWidoczny({ ekran: 'projekty', stan: 'typowy', palcem: false });
    czekaj(OPOZNIENIE_PROSBY_MS + 1);
    expect(popros).not.toHaveBeenCalled();
    palcem('historia');
    czekaj(OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(1);
  });

  test.each(['pusty', 'ladowanie', 'blad', 'ostrzezenie', 'import-w-toku', 'synchronizacja-w-toku'] as StanEkranu[])(
    'BR-DAN-012/S9 P-1250 (e): Projekty w stanie „%s” (nie typowym) → 0 wywołań', (stan) => {
      palcem('projekty', stan);
      czekaj(10 * OPOZNIENIE_PROSBY_MS);
      expect(popros).not.toHaveBeenCalled();
    });

  test('BR-DAN-012/S9 P-1250 (e): Historia z pustym miesiącem („Tu zobaczysz dni, w które dziergasz.”) → 0 wywołań', () => {
    palcem('historia', 'pusty');
    czekaj(10 * OPOZNIENIE_PROSBY_MS);
    expect(popros).not.toHaveBeenCalled();
  });
});

describe('BR-DAN-012/S10 P-1251 (d): okno „Uczciwe zasady” w wizycie wyklucza prośbę do końca wizyty', () => {
  test('BR-DAN-012/S10 P-1251 (d): okno pokazane przed wejściem (na dowolnej zakładce) → 0 wywołań w tej wizycie', () => {
    wizyta.oknoUczciweZasady();
    palcem('projekty');
    czekaj(10 * OPOZNIENIE_PROSBY_MS);
    palcem('historia');
    czekaj(10 * OPOZNIENIE_PROSBY_MS);
    expect(popros).not.toHaveBeenCalled();
  });

  test('BR-DAN-012/S10 P-1251 (d): okno pokazane w trakcie opóźnienia → prośba anulowana', () => {
    palcem('historia');
    czekaj(OPOZNIENIE_PROSBY_MS / 2);
    wizyta.oknoUczciweZasady();
    czekaj(2 * OPOZNIENIE_PROSBY_MS);
    expect(popros).not.toHaveBeenCalled();
  });

  test('BR-DAN-012/S10 P-1251 (d): kolejna wizyta (tło → pierwszy plan) bez okna → prośba może paść', () => {
    wizyta.oknoUczciweZasady();
    wizyta.wTlo();
    wizyta.naPierwszyPlan();
    palcem('projekty');
    czekaj(OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(1);
  });
});

describe('BR-DAN-012/S5 P-1250 (g): jedna próba na wizytę', () => {
  test('BR-DAN-012/S5 P-1250 (g): po udanej prośbie drugie wejście w tej samej wizycie (inna zakładka i ta sama) → 0 dodatkowych wywołań', () => {
    palcem('projekty');
    czekaj(OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(1);
    palcem('historia');
    czekaj(2 * OPOZNIENIE_PROSBY_MS);
    palcem('projekty');
    czekaj(2 * OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(1);
  });

  test('BR-DAN-012/S5 P-1250 (g): nowa wizyta (tło → pierwszy plan) daje nową próbę', () => {
    palcem('projekty');
    czekaj(OPOZNIENIE_PROSBY_MS);
    wizyta.wTlo();
    wizyta.naPierwszyPlan();
    palcem('historia');
    czekaj(OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(2);
  });

  test('BR-DAN-012/S5 P-1250: wyjątek w `popros` nie wywraca ekranu ani nie ponawia próby w tej wizycie', () => {
    popros.mockImplementation(() => { throw new Error('brak sceny'); });
    palcem('projekty');
    expect(() => czekaj(OPOZNIENIE_PROSBY_MS)).not.toThrow();
    palcem('historia');
    czekaj(OPOZNIENIE_PROSBY_MS);
    expect(popros).toHaveBeenCalledTimes(1);
  });
});
