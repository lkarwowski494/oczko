#!/usr/bin/env bash
# IM3 (08 fix, KO-275): hipoteza A (kreska B w oknie podmiany kreski A) na atrapie IM2 (docs/programista/im2-atrapa/atrapa.swift) i fragmencie
# WidokWzoru.swift (canvasViewDrawingDidChange … prostaKreska). Nie jest testem bramki: atrapa nie odtwarza PencilKit. Wymaga swiftc (Swift 6.0.3).
set -euo pipefail
K="$(cd "$(dirname "$0")/../../.." && pwd)"; T="$(mktemp -d)"; O="$K/modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika"; D="$(dirname "$0")"
python3 - "$K/modules/oczko-wzor/ios/WidokWzoru.swift" "$T/fragment.swift" <<'PY'
import sys
s=open(sys.argv[1]).read(); f=s[s.index('  func canvasViewDrawingDidChange'):s.index('  /// 10-wydanie-019 (AO, P-748)')]
f=f.replace('private func naprawPlotna','func naprawPlotna')
open(sys.argv[2],'w').write(f+'  func naprawPlotnaZ(_ s: Int) { naprawPlotna(s, proba: 0, tylkoRownaLiczba: true) }\n')
PY
{ cat "$K/docs/programista/im2-atrapa/atrapa.swift" "$T/fragment.swift"; echo '}'; cat "$D/sym-ab.swift"; } > "$T/main.swift"
swiftc -o "$T/sym" "$O/ProstowanieKreski.swift" "$O/PolitykaKreski.swift" "$O/DiagnostykaKresek.swift" "$O/StaleWzoru.swift" "$O/StaleWzoru+Prostowanie.swift" "$T/main.swift" 2> "$T/kompilacja.txt" || { cat "$T/kompilacja.txt"; exit 2; }
"$T/sym"
