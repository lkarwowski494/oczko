# Różnica 1.0.3 względem cff8cbc1

Baza: `cff8cbc1207746657f6586d2c7e70df2fb7cd205` · głowa: `5f848aafa70d55282d77b2e4c0f6b995923de570` · wersja docelowa: `1.0.3` · skrypt: `node scripts/wydanie/roznica-wersji.mjs` (test: `tests/wydanie/roznica-wersji.test.ts`)

## Wynik: OK — różnica poza dokumentacją dotyczy tylko pól wersji


## Pliki (git diff --name-status)

```
M	app.json
M	docs/decyzje.md
M	docs/jakosc/przypadki-uzycia.md
A	docs/jakosc/test-fizyczny/1281.md
A	docs/wydanie/lista-1-0-3.md
D	docs/wydanie/metadane/co-nowego-1-0-2.store.json
A	docs/wydanie/metadane/co-nowego-1-0-3.store.json
M	docs/wydanie/metadane/en.store.json
D	docs/wydanie/metadane/notatka-recenzja-1-0-2.txt
A	docs/wydanie/metadane/notatka-recenzja-1-0-3.txt
A	docs/wydanie/wy4-verify.txt
M	package-lock.json
M	package.json
M	scripts/wydanie/roznica-wersji.mjs
M	tests/jakosc/wersja-wydania.test.ts
D	tests/wydanie/co-nowego-1-0-2.test.ts
A	tests/wydanie/co-nowego-1-0-3.test.ts
M	tests/wydanie/eula-w-opisie.test.ts
M	tests/wydanie/metadane-przeklad.test.ts
M	tests/wydanie/roznica-wersji.test.ts
```

## Linie wersji (app.json, package.json, package-lock.json, test wersji; git diff -U0)

```
-    "version": "1.0.2",
+    "version": "1.0.3",
-  "version": "1.0.2",
+  "version": "1.0.3",
-      "version": "1.0.2",
+      "version": "1.0.3",
-  "version": "1.0.2",
+  "version": "1.0.3",
-   od WY3 (KO-251): 1.0.2 (kod 1.0.2 z JQ1: „−1” i „+2”, krok, „Zrealizuj kod” itd.; docs/zakres-1-0-2.md);
+   WY3 (KO-251): 1.0.2 (kod 1.0.2 z JQ1: „−1” i „+2”, krok, „Zrealizuj kod” itd.; docs/zakres-1-0-2.md);
+   od WY4 (KO-278): 1.0.3 (kod 1.0.3: cel liczby oczek U8-A, prosta kreska zakreślacza U12, pełna szerokość wzoru U13, poprawka Worda PU-057; docs/zakres-1-0-3.md);
-test('KO-251: app.json expo.version = 1.0.2 (wydanie 1.0.2, WY3)', () => {
-  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.2');
+test('KO-278: app.json expo.version = 1.0.3 (wydanie 1.0.3, WY4)', () => {
+  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.3');
-  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.2', '1.0.2', '1.0.2']);
+  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.3', '1.0.3', '1.0.3']);
```

## git diff --stat

```
 app.json                                           |   2 +-
 docs/decyzje.md                                    |   4 +
 docs/jakosc/przypadki-uzycia.md                    |   1 +
 docs/jakosc/test-fizyczny/1281.md                  | 110 +++++++++++++++++++
 docs/wydanie/lista-1-0-3.md                        | 122 +++++++++++++++++++++
 docs/wydanie/metadane/co-nowego-1-0-2.store.json   |  94 ----------------
 docs/wydanie/metadane/co-nowego-1-0-3.store.json   |  94 ++++++++++++++++
 docs/wydanie/metadane/en.store.json                |   8 +-
 ...cenzja-1-0-2.txt => notatka-recenzja-1-0-3.txt} |   2 +-
 docs/wydanie/wy4-verify.txt                        |  13 +++
 package-lock.json                                  |   4 +-
 package.json                                       |   2 +-
 scripts/wydanie/roznica-wersji.mjs                 |  12 +-
 tests/jakosc/wersja-wydania.test.ts                |   9 +-
 ...owego-1-0-2.test.ts => co-nowego-1-0-3.test.ts} |  46 ++++----
 tests/wydanie/eula-w-opisie.test.ts                |   2 +-
 tests/wydanie/metadane-przeklad.test.ts            |   2 +-
 tests/wydanie/roznica-wersji.test.ts               |  18 +--
 18 files changed, 399 insertions(+), 146 deletions(-)
```
