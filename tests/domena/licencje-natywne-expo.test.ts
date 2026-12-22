// I-002 (recenzja buildu 3, P2): lista bibliotek natywnych pomijała pody ciągnięte przez moduły Expo. Źródła (odczyt 2026-11-10):
//  - openiap 3.6.0: node_modules/expo-iap/openiap-versions.json ("apple": "3.6.0"); log CI testflight run 42746522234: „Installing openiap (3.6.0)”;
//    LICENSE: https://raw.githubusercontent.com/hyodotdev/openiap/3.6.0/LICENSE („Copyright (c) 2025 hyo.dev”, MIT).
// SDWebImage, SDWebImageWebPCoder i libwebp wchodziły do paczki tylko przez expo-image-manipulator; usunięte razem z nim (IM8, ADR-0045, P-1324).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NATYWNE_IOS, TEKSTY_LICENCJI } from '../../src/domena/licencje.generated';

const KORZEN = join(__dirname, '../..');
const json = (plik: string): unknown => JSON.parse(readFileSync(join(KORZEN, plik), 'utf8'));
const wpis = (nazwa: string) => NATYWNE_IOS.find((r) => r[0] === nazwa);

describe('I-002: biblioteki natywne z modułów Expo na liście w aplikacji', () => {
  test.each([
    ['openiap', '3.6.0', 'MIT', 'Copyright (c) 2025 hyo.dev'],
  ])('%s %s: licencja %s i nota „%s” (ze źródła), treść licencji dostępna w aplikacji', (nazwa, wersja, licencja, nota) => {
    expect(wpis(nazwa)).toEqual([nazwa, wersja, licencja, [nota]]);
    expect(TEKSTY_LICENCJI[licencja]?.tekst.length).toBeGreaterThan(500);
  });
  test('wersja zgodna z tym, co trafia do paczki: openiap z expo-iap', () => {
    const iap = json('node_modules/expo-iap/openiap-versions.json') as { apple?: unknown };
    expect(wpis('openiap')?.[1]).toBe(iap.apple);
  });
  test('IM8: biblioteki expo-image-manipulator nie są na liście i żaden podspec z node_modules ich nie wciąga', () => {
    for (const nazwa of ['SDWebImage', 'SDWebImageWebPCoder', 'libwebp']) expect(wpis(nazwa)).toBeUndefined();
    const podspecy = readdirSync(join(KORZEN, 'node_modules')).filter((n) => /^(expo|react-native)/.test(n))
      .flatMap((n) => ['', 'ios'].map((k) => join('node_modules', n, k)).filter((k) => existsSync(join(KORZEN, k))))
      .flatMap((k) => readdirSync(join(KORZEN, k)).filter((f) => f.endsWith('.podspec')).map((f) => join(k, f)));
    expect(podspecy.length).toBeGreaterThan(15);
    expect(podspecy.filter((p) => /SDWebImage|libwebp/.test(readFileSync(join(KORZEN, p), 'utf8')))).toEqual([]);
  });
});
