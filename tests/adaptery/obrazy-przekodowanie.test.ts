// IM8 (KO-323, ADR-0045): przekodowanie zdjęcia we własnym module `oczko-obrazy` zamiast expo-image-manipulator, który zlecał pracę z priorytetem
// `.background` (docs/programista/dg5-zdjecia.md: start po 62–88 s na obciążonej maszynie). Adapter i jego kontrakt bez zmian: ścieżka → ścieżka
// pliku pośredniego JPEG, każdy błąd = odrzucona obietnica (wołający pokazuje alert, nic nie zapisuje). Swift nie kompiluje się na Linuksie:
// część natywna sprawdzana tu statycznie, piksele i metadane w `swift test` (modules/oczko-obrazy/Pakiet) na macOS.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { przekodujDoJpeg } from '../../src/platforma/obrazy';
import { YAML } from '../jakosc/maestro-runner';

const KORZEN = join(__dirname, '../..');
const MODUL = 'modules/oczko-obrazy';
const czytaj = (p: string): string => readFileSync(join(KORZEN, p), 'utf8');
const bezKomentarzy = (s: string): string => s.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

describe('adapter przekodujDoJpeg', () => {
  test('zwykła ścieżka (spacje, polskie znaki, %) idzie do modułu bez kodowania URL, jakość 0,9; wynik = ścieżka z modułu', async () => {
    const wywolania: [string, number][] = [];
    const w = await przekodujDoJpeg('/a/Zdjęcie 100% x#1.HEIC', { przekodujDoJpeg: async (s: string, j: number) => { wywolania.push([s, j]); return '/cache/OczkoObrazy/u.jpg'; } });
    expect(wywolania).toEqual([['/a/Zdjęcie 100% x#1.HEIC', 0.9]]);
    expect(w).toBe('/cache/OczkoObrazy/u.jpg');
  });
  test('błąd modułu i brak modułu (inna platforma, build bez poda) → odrzucona obietnica, nie ścieżka', async () => {
    await expect(przekodujDoJpeg('/a.jpg', { przekodujDoJpeg: async () => { throw new Error('uszkodzony'); } })).rejects.toThrow('uszkodzony');
    await expect(przekodujDoJpeg('/a.jpg', null)).rejects.toThrow('OczkoObrazy');
  });
});

describe('moduł Swift oczko-obrazy (statycznie)', () => {
  test('przekodowanie na własnej kolejce .userInitiated — nie w tle, nie na głównej, nie na wspólnej kolejce funkcji Expo', () => {
    const m = bezKomentarzy(czytaj(`${MODUL}/ios/OczkoObrazyModule.swift`));
    expect(m).toMatch(/Name\("OczkoObrazy"\)/);
    expect(m).toMatch(/let (\w+) = DispatchQueue\(label: "[^"]+", qos: \.userInitiated\)/);
    const kolejka = /let (\w+) = DispatchQueue\(/.exec(m)?.[1] ?? '';
    expect(m).toMatch(new RegExp(`AsyncFunction\\("przekodujDoJpeg"\\)[\\s\\S]*\\}\\.runOnQueue\\(Self\\.${kolejka}\\)`));
  });
  test('w Swift aplikacji (modules/, targets/) nie ma pracy z priorytetem .background ani .utility', () => {
    const pliki = ['modules', 'targets'].flatMap((k) => readdirSync(join(KORZEN, k), { recursive: true, encoding: 'utf8' }).filter((p) => p.endsWith('.swift') && !p.includes('.build')).map((p) => join(k, p)));
    expect(pliki.length).toBeGreaterThan(20);
    expect(pliki.filter((p) => /priority:\s*\.(background|utility|low)\b|qos:\s*\.(background|utility)\b/.test(bezKomentarzy(czytaj(p))))).toEqual([]);
  });
  test('pod kompiluje rdzeń z pakietu testowanego przez `swift test` (te same pliki, bez kopii); podspec z minimum iOS 18 i autolinkingiem', () => {
    const p = czytaj(`${MODUL}/OczkoObrazy.podspec`);
    expect(p).toMatch(/source_files = \['ios\/\*\*\/\*\.swift', 'Pakiet\/Sources\/OczkoObrazyRdzen\/\*\.swift'\]/);
    expect(p).toMatch(/:ios => '18\.0'/);
    expect(JSON.parse(czytaj(`${MODUL}/expo-module.config.json`))).toEqual({ platforms: ['apple'], apple: { modules: ['OczkoObrazyModule'], podspecPath: 'OczkoObrazy.podspec' } });
  });
  test('zadanie swift-test w jakosc-ios.yml uruchamia pakiet i nie gubi kodu wyjścia w potoku', () => {
    const wf = YAML.parse(czytaj('.github/workflows/jakosc-ios.yml')) as { jobs: Record<string, { steps: { run?: string }[] }> };
    const krok = wf.jobs['swift-test']?.steps.find((s) => s.run?.includes(`cd ${MODUL}/Pakiet`));
    expect(krok?.run).toMatch(/set -o pipefail[\s\S]*swift test/);
  });
});

test('expo-image-manipulator usunięty: brak w package.json, package-lock.json, node_modules i w imporcie kodu', () => {
  expect(czytaj('package.json')).not.toContain('expo-image-manipulator');
  expect(czytaj('package-lock.json')).not.toContain('expo-image-manipulator');
  expect(existsSync(join(KORZEN, 'node_modules/expo-image-manipulator'))).toBe(false);
  expect(czytaj('src/platforma/obrazy.ts')).not.toMatch(/from 'expo-image-manipulator'/);
});
