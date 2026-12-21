// SONDA ADR-0044 §2 (KO-309), kod jednorazowy (tylko gałąź claude/sonda-alarmkit-2026-12-21): adapter modułu OczkoSondaAlarmKit.
import { natywny } from '../../modules/oczko-sonda-alarmkit';

/** Identyfikator w metadanych alarmu: sonda nie wiąże karty z żadnym licznikiem (AlarmKit zna tylko ten napis). */
export const LICZNIK_SONDY = 'sonda';

export const sondaStart = (): Promise<string> => natywny().sondaAlarmKitStart(LICZNIK_SONDY);
export const sondaStop = (): Promise<void> => natywny().sondaAlarmKitStop();
