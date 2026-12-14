// Miejsce, opóźnienie i anulowanie drugiego momentu prośby o ocenę (1.0.4; P-1250, P-1251, P-1263, P-1264; BR-DAN-012/S5, S9, S10, S11; docs/design/1-0-4.md).
// Czysta logika wizyty, bez Reacta i bez zegara systemowego poza `setTimeout` (testy: fake timers); podpięcie do zakładek i AppState: `ProsbaWizyty.tsx`.
// Wizyta = jedno przejście aplikacji na pierwszy plan (P-1251). Znaczniki „próba zużyta” i „okno w wizycie” żyją tylko w pamięci i zerują się w `naPierwszyPlan`.
// Koordynator nie zna warunków danych (próg dni, limit, wersja, odstęp): `popros` to przypadek użycia `prosbaNaSpokojnymEkranie`, który woła bramkę.
import { OPOZNIENIE_PROSBY_MS } from '../konfiguracja';

export type EkranProsby = 'dzis' | 'licznik' | 'wzor' | 'projekty' | 'historia' | 'szczegol-projektu' | 'stoper' | 'narzedzia' | 'ustawienia' | 'oferta-pro' | 'sesje' | 'korekta-sesji' | 'ostatnio-usuniete';
export type StanEkranuProsby = 'typowy' | 'pusty' | 'ladowanie' | 'blad' | 'ostrzezenie' | 'import-w-toku' | 'synchronizacja-w-toku';
export type ZdarzenieEkranuProsby = 'przewijanie' | 'zmiana-miesiaca' | 'arkusz' | 'menu' | 'okno' | 'alert';

export interface WizytaProsby {
  /** Aplikacja na pierwszym planie: początek wizyty (zeruje znaczniki; nie jest wejściem na ekran). */
  naPierwszyPlan(): void;
  /** Tło albo blokada ekranu: anuluje opóźnione wywołanie. */
  wTlo(): void;
  /** Zmiana widocznego ekranu; `palcem` = świadome przełączenie zakładki (nie powrót z tła, nie „‹ Projekty”, nie „Wybierz projekt ›”). */
  ekranWidoczny(w: { ekran: EkranProsby; stan: StanEkranuProsby; palcem: boolean }): void;
  /** Ekran bazowy przestał być widoczny (inna zakładka, ekran nad zakładkami): anuluje opóźnione wywołanie i zużywa próbę wizyty. */
  ekranZakryty(): void;
  /** Zmiana stanu ekranu widocznego. */
  stan(s: StanEkranuProsby): void;
  /** Zdarzenia na ekranie widocznym: przewijanie i zmiana miesiąca nie anulują, arkusz, menu, okno i alert tak. */
  zdarzenie(z: ZdarzenieEkranuProsby): void;
  /** Okno „Uczciwe zasady” pokazane w tej wizycie (dowolna zakładka): wyklucza prośbę do końca wizyty (P-1251). */
  oknoUczciweZasady(): void;
}

const BAZOWE: readonly EkranProsby[] = ['projekty', 'historia'];

export function utworzWizyteProsby(o: { popros: () => void | Promise<void>; opoznienieMs?: number }): WizytaProsby {
  const opoznienieMs = o.opoznienieMs ?? OPOZNIENIE_PROSBY_MS;
  let zuzyta = false;       // jedna próba na wizytę (P-1250 (g)); anulowana próba też ją zużywa (P-1250 (3))
  let okno = false;         // okno „Uczciwe zasady” w tej wizycie (P-1251)
  let timer: ReturnType<typeof setTimeout> | null = null;
  let bazowy = false;       // widoczny jest Projekty albo Historia
  let wejscie = false;      // świadome wejście palcem czeka na stan typowy (tylko z „ładowanie”, P-1263)

  const anuluj = (): void => {
    if (timer === null) return;
    clearTimeout(timer);
    timer = null;
    zuzyta = true;
  };
  const wywolaj = (): void => {
    timer = null;
    zuzyta = true;
    try {
      void Promise.resolve(o.popros()).catch(() => undefined); // błąd prośby nigdy nie wywraca ekranu (BR-DAN-012/S16); ponowienie w następnej wizycie
    } catch { /* wyjątek synchroniczny z `popros`: jak wyżej */ }
  };
  const start = (): void => {
    if (zuzyta || okno || timer !== null) return;
    timer = setTimeout(wywolaj, opoznienieMs);
  };
  const wyjdzZEkranu = (): void => { anuluj(); wejscie = false; };

  return {
    naPierwszyPlan() { wyjdzZEkranu(); zuzyta = false; okno = false; },
    wTlo() { wyjdzZEkranu(); },
    ekranWidoczny({ ekran, stan, palcem }) {
      wyjdzZEkranu();
      bazowy = BAZOWE.includes(ekran);
      if (!bazowy || !palcem) return;
      if (stan === 'typowy') start();
      else wejscie = stan === 'ladowanie'; // inny stan nietypowy nie startuje próby i jej nie zużywa; dane „ładują się” zwykle chwilę po wejściu
    },
    ekranZakryty() { wyjdzZEkranu(); bazowy = false; },
    stan(s) {
      if (!bazowy) return;
      if (s !== 'typowy') { anuluj(); if (s !== 'ladowanie') wejscie = false; return; }
      if (wejscie) { wejscie = false; start(); } // „ładowanie” → typowy po wejściu palcem: licznik liczy się od chwili, gdy dane są załadowane (P-1263)
    },
    zdarzenie(z) {
      if (z === 'przewijanie' || z === 'zmiana-miesiaca') return;
      wejscie = false;
      anuluj();
    },
    oknoUczciweZasady() { okno = true; wejscie = false; anuluj(); },
  };
}
