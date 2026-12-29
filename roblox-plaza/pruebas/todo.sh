#!/bin/sh
# corre los cinco tramos del recorrido a la vez. Uso: todo.sh <lune> <Mini-API-Dump.json> <carpeta para las fotos>
cd "$(dirname "$0")/.."
for n in 1 2 3 4 5; do mkdir -p "$3/$n"; "$1" run pruebas/simula "$2" "$3/$n" $n > "$3/$n.txt" 2>&1 & done
wait
grep -h "todo corrió\|patio:" "$3"/[1-5].txt; for n in 1 2 3 4 5; do grep -q "todo corrió" "$3/$n.txt" || { echo "FALLA el tramo $n"; tail -8 "$3/$n.txt"; }; done
