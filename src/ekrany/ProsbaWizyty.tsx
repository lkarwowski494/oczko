// Podpięcie wizyty prośby o ocenę (`prosba-wizyty.ts`) do aplikacji: AppState → początek i koniec wizyty, zakładki Projekty i Historia → wejście palcem, ekran i jego stan,
// przypadek użycia `prosbaNaSpokojnymEkranie` jako `popros` (P-1250, P-1251, P-1264; docs/design/1-0-4.md „Dla 08”). Bez nowego UI, tekstu i klucza i18n: okno rysuje iOS.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAplikacja } from '../kompozycja/Kontekst';
import { portOceny } from '../kompozycja/system';
import { prosbaNaSpokojnymEkranie } from '../przypadki-uzycia/ocena';
import { utworzWizyteProsby, type StanEkranuProsby, type WizytaProsby, type ZdarzenieEkranuProsby } from './prosba-wizyty';

type Kontekst = { wizyta: WizytaProsby; oznaczPalcem(ekran: 'projekty' | 'historia'): void; zuzyjPalcem(ekran: 'projekty' | 'historia'): boolean };
const BezWizyty: Kontekst = { wizyta: utworzWizyteProsby({ popros: () => undefined }), oznaczPalcem: () => undefined, zuzyjPalcem: () => false }; // testy ekranów bez dostawcy: nic nie prosi
const KontekstWizyty = createContext<Kontekst>(BezWizyty);

export function DostawcaWizytyProsby({ children }: { children: React.ReactNode }): React.ReactElement {
  const { kontener } = useAplikacja();
  const palcem = useRef<'projekty' | 'historia' | null>(null);
  const wartosc = useMemo<Kontekst>(() => ({
    // `inneOkno: false`: okno „Uczciwe zasady” wyklucza prośbę w wizycie już przed `popros` (prosba-wizyty.ts); bramka dostaje to samo jako drugi, niezależny sygnał.
    wizyta: utworzWizyteProsby({ popros: () => prosbaNaSpokojnymEkranie(kontener.z, portOceny, { inneOkno: false }).then(() => undefined) }),
    oznaczPalcem: (e) => { palcem.current = e; },
    zuzyjPalcem: (e) => { const tak = palcem.current === e; palcem.current = null; return tak; },
  }), [kontener]);
  useEffect(() => {
    const { wizyta } = wartosc;
    if (AppState.currentState === 'active') wizyta.naPierwszyPlan();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') wizyta.naPierwszyPlan(); else wizyta.wTlo(); }); // 'inactive' (alert systemowy, centrum sterowania) anuluje jak tło
    return () => { sub.remove(); wizyta.wTlo(); };
  }, [wartosc]);
  return <KontekstWizyty value={wartosc}>{children}</KontekstWizyty>;
}

/** Do `listeners.tabPress` zakładki: świadome przełączenie palcem (nie dotknięcie już aktywnej zakładki) oznacza, że najbliższe wejście na ten ekran jest „wejściem” (docs/design/1-0-4.md). */
export function useOznaczPrzelaczeniePalcem(): (ekran: 'projekty' | 'historia') => void {
  return useContext(KontekstWizyty).oznaczPalcem;
}

/** Ekran bazowy (Projekty, Historia) zgłasza wizycie widoczność i stan; zwraca zgłoszenie zdarzeń (arkusz, menu, okno, alert, przewijanie). */
export function useProsbaEkranu(ekran: 'projekty' | 'historia', stan: StanEkranuProsby): (z: ZdarzenieEkranuProsby) => void {
  const { wizyta, zuzyjPalcem } = useContext(KontekstWizyty);
  const stanRef = useRef(stan);
  stanRef.current = stan;
  const zgloszony = useRef<StanEkranuProsby | null>(null); // stan znany wizycie; null = ekran nie jest widoczny
  useFocusEffect(useCallback(() => {
    zgloszony.current = stanRef.current;
    wizyta.ekranWidoczny({ ekran, stan: stanRef.current, palcem: zuzyjPalcem(ekran) });
    return () => { zgloszony.current = null; wizyta.ekranZakryty(); };
  }, [ekran, wizyta, zuzyjPalcem]));
  useEffect(() => {
    if (zgloszony.current === null || zgloszony.current === stan) return;
    zgloszony.current = stan;
    wizyta.stan(stan);
  }, [stan, wizyta]);
  return wizyta.zdarzenie;
}

/** Okno „Uczciwe zasady” (dowolna zakładka): wyklucza prośbę do końca wizyty. */
export function useOknoUczciweZasady(): () => void {
  return useContext(KontekstWizyty).wizyta.oknoUczciweZasady;
}
