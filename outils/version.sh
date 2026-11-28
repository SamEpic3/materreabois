#!/bin/sh
# Monte le numéro de version partout (js/version.js et le cache hors ligne de sw.js) : sh outils/version.sh
cd "$(dirname "$0")/.."
n=$(sed -n "s/.*APP_VER='v\([0-9]*\)'.*/\1/p" js/version.js);m=$((n+1))
sed -i "s/APP_VER='v$n'/APP_VER='v$m'/" js/version.js
sed -i "s/terre-a-bois-v$n'/terre-a-bois-v$m'/" sw.js
echo "version $n -> $m"
