// Most do modułu Swift OczkoObrazy (ADR-0045); jedyne miejsce require dla tego modułu. Adapter: src/platforma/obrazy.ts.
// Moduł opcjonalny: build bez modułu dostaje null — adapter odrzuca wtedy obietnicę, a wołający pokazuje komunikat błędu zapisu.
import { requireOptionalNativeModule } from 'expo-modules-core';

export interface OczkoObrazyNatywny {
  /** Ścieżka zdjęcia (JPEG, HEIC, PNG…, bez `file://`) → ścieżka nowego JPEG w pamięci podręcznej (`OczkoObrazy/<UUID>.jpg`); usuwa go wołający.
   *  Odrzucenie: uszkodzony | pamiec | kodowanie | zapis (BladPrzekodowania w Pakiet/). */
  przekodujDoJpeg(sciezka: string, jakosc: number): Promise<string>;
}

export const natywny = (): OczkoObrazyNatywny | null => requireOptionalNativeModule<OczkoObrazyNatywny>('OczkoObrazy');
