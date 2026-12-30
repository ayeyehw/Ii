#!/bin/sh
# Revisa todo y arma LaPlaza.rbxl. Uso: sh revisa.sh <carpeta herramientas> [fotos]
# La carpeta trae Mini-API-Dump.json, globalTypes.d.luau y tres/ (three y playwright). Las salidas quedan en <carpeta>/sim.
H="$(cd "$1" && pwd)" || exit 1
cd "$(dirname "$0")" || exit 1
MAL=0
rojo sourcemap default.project.json -o "$H/sourcemap.json" || exit 1
echo "1. Tipos"; luau-lsp analyze --definitions="$H/globalTypes.d.luau" --sourcemap="$H/sourcemap.json" src > "$H/tipos.txt" 2>&1; if grep -E "(Type|Syntax)Error" "$H/tipos.txt"; then MAL=1; fi
echo "2. Reglas"; lune run pruebas/reglas || MAL=1
echo "3. Recorrido en el Roblox simulado"; SAL="$(sh pruebas/todo.sh lune "$H/Mini-API-Dump.json" "$H/sim")"; echo "$SAL"; case "$SAL" in *FALLA*) MAL=1;; esac
echo "4. Archivo"; rojo build default.project.json -o LaPlaza.rbxl || MAL=1
if [ "$2" = fotos ]; then echo "5. Fotos"; for n in 1 2 3 4 5; do node pruebas/foto.mjs "$H/sim/$n" "$H/tres" || MAL=1; done; echo "Quedaron en $H/sim"; fi
[ $MAL = 0 ] && echo "Todo bien." || { echo "Hay fallas."; exit 1; }
