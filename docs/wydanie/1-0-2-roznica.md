# Różnica 1.0.2 względem ba89f648

Baza: `ba89f64823be470995e837d76a7e822a94e2c329` · głowa: `8b08052c4ef195ae86a1c463d6c601c61f1db2eb` · wersja docelowa: `1.0.2` · skrypt: `node scripts/wydanie/roznica-wersji.mjs` (test: `tests/wydanie/roznica-wersji.test.ts`)

## Wynik: OK — różnica poza dokumentacją dotyczy tylko pól wersji


## Pliki (git diff --name-status)

```
M	app.json
M	docs/decyzje.md
A	docs/wydanie/1-0-2-roznica.md
A	docs/wydanie/lista-1-0-2.md
D	docs/wydanie/metadane/co-nowego-1-0-1.store.json
A	docs/wydanie/metadane/co-nowego-1-0-2.store.json
M	docs/wydanie/metadane/en.store.json
A	docs/wydanie/metadane/notatka-recenzja-1-0-2.txt
M	package-lock.json
M	package.json
M	scripts/wydanie/roznica-wersji.mjs
M	tests/jakosc/wersja-wydania.test.ts
M	tests/wydanie/asc-metadane.test.ts
D	tests/wydanie/co-nowego-1-0-1.test.ts
A	tests/wydanie/co-nowego-1-0-2.test.ts
M	tests/wydanie/eula-w-opisie.test.ts
M	tests/wydanie/metadane-przeklad.test.ts
M	tests/wydanie/roznica-wersji.test.ts
```

## Linie wersji (app.json, package.json, package-lock.json, test wersji; git diff -U0)

```
-    "version": "1.0.1",
+    "version": "1.0.2",
-  "version": "1.0.1",
+  "version": "1.0.2",
-      "version": "1.0.1",
+      "version": "1.0.2",
-  "version": "1.0.1",
+  "version": "1.0.2",
-/* P-300, P-306 (B), P-519: wersja pierwszego wydania publicznego to 1.0.0; od KO-203 wydanie 1.0.1 (tylko nowe zrzuty w App Store Connect, kod jak build 1221);
+/* P-300, P-306 (B), P-519: wersja pierwszego wydania publicznego to 1.0.0; KO-203: 1.0.1 (tylko nowe zrzuty w App Store Connect, kod jak build 1221);
+   od WY3 (KO-251): 1.0.2 (kod 1.0.2 z JQ1: „−1” i „+2”, krok, „Zrealizuj kod” itd.; docs/zakres-1-0-2.md);
-test('KO-203: app.json expo.version = 1.0.1 (wydanie tylko dla zrzutów; kod jak 1.0.0 b1221)', () => {
-  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.1');
+test('KO-251: app.json expo.version = 1.0.2 (wydanie 1.0.2, WY3)', () => {
+  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.2');
-  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.1', '1.0.1', '1.0.1']);
+  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.2', '1.0.2', '1.0.2']);
```

## git diff --stat

```
 app.json                                         |  2 +-
 docs/decyzje.md                                  |  3 +
 docs/wydanie/1-0-2-roznica.md                    | 74 +++++++++++++++++++
 docs/wydanie/lista-1-0-2.md                      | 78 ++++++++++++++++++++
 docs/wydanie/metadane/co-nowego-1-0-1.store.json | 94 ------------------------
 docs/wydanie/metadane/co-nowego-1-0-2.store.json | 94 ++++++++++++++++++++++++
 docs/wydanie/metadane/en.store.json              |  8 +-
 docs/wydanie/metadane/notatka-recenzja-1-0-2.txt | 29 ++++++++
 package-lock.json                                |  4 +-
 package.json                                     |  2 +-
 scripts/wydanie/roznica-wersji.mjs               | 14 ++--
 tests/jakosc/wersja-wydania.test.ts              |  9 ++-
 tests/wydanie/asc-metadane.test.ts               |  5 +-
 tests/wydanie/co-nowego-1-0-1.test.ts            | 46 ------------
 tests/wydanie/co-nowego-1-0-2.test.ts            | 84 +++++++++++++++++++++
 tests/wydanie/eula-w-opisie.test.ts              |  2 +-
 tests/wydanie/metadane-przeklad.test.ts          |  2 +-
 tests/wydanie/roznica-wersji.test.ts             | 18 ++---
 18 files changed, 397 insertions(+), 171 deletions(-)
```
