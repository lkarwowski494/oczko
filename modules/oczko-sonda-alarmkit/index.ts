// SONDA ADR-0044 §2 (KO-309): most do modułu Swift OczkoSondaAlarmKit; kod jednorazowy, tylko gałąź sondy.
import { requireNativeModule } from 'expo-modules-core';

export interface OczkoSondaAlarmKitNatywny {
  /** Prośba o zgodę „Alarmy”, zaplanowanie odliczania i natychmiastowa pauza (karta AlarmKit w stanie pauzy). Zwraca identyfikator alarmu. iOS < 26: błąd. */
  sondaAlarmKitStart(licznikId: string): Promise<string>;
  /** `cancel(id:)` ostatniego alarmu sondy (karta znika, alarm nie dzwoni). */
  sondaAlarmKitStop(): Promise<void>;
}

export const natywny = (): OczkoSondaAlarmKitNatywny => requireNativeModule<OczkoSondaAlarmKitNatywny>('OczkoSondaAlarmKit');
