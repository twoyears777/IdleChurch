#!/bin/bash
# Prüft idlechurch_match_melden in einem eigenen, leeren Postgres (nie an der echten Datenbank). Braucht postgresql. Aufruf: bash werkzeuge/sql/pruefen/match-melden.sh
set -e
HIER="$(cd "$(dirname "$0")" && pwd)"; BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); chmod 777 "$D"
WER=(); [ "$(id -u)" = 0 ] && WER=(runuser -u postgres --)
weg() { "${WER[@]}" "$BIN/pg_ctl" -D "$D/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$D"; }; trap weg EXIT
"${WER[@]}" "$BIN/initdb" -D "$D/db" -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
"${WER[@]}" "$BIN/pg_ctl" -D "$D/db" -o "-k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
P=("${WER[@]}" psql -h "$D" -d postgres -q -v ON_ERROR_STOP=1)
for f in "$HIER/match-basis.sql" "$HIER/../supabase-1.28.0-match-daten.sql" "$HIER/../supabase-1.29.0-match-melden.sql" "$HIER/match-melden.sql"; do cat "$f" | "${P[@]}"; done
echo "Alles in Ordnung"
