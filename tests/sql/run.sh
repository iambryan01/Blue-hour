#!/bin/sh
# Test migracji Supabase na lokalnym PostgreSQL (16+): role, RLS, zapis warunkowy, historia, usunięcie konta.
set -e
PGBIN=${PGBIN:-/usr/lib/postgresql/16/bin}
DIR=$(mktemp -d)
chown postgres "$DIR" 2>/dev/null || true
RUN="su postgres -s /bin/sh -c"
[ "$(id -u)" = "0" ] || RUN="sh -c"
$RUN "$PGBIN/initdb -D $DIR/data -A trust -U postgres >/dev/null && $PGBIN/pg_ctl -D $DIR/data -o '-p 55432 -k $DIR' -l $DIR/log start >/dev/null"
trap "$RUN \"$PGBIN/pg_ctl -D $DIR/data stop -m fast >/dev/null\"; rm -rf $DIR" EXIT
sleep 1
P="psql -h $DIR -p 55432 -U postgres -v ON_ERROR_STOP=1 -q"
HERE=$(dirname "$0")
$P -c "create database bh" postgres
$P -f "$HERE/supabase_shim.sql" bh
$P -f "$HERE/../../supabase/migrations/20261219000000_progress.sql" bh
$P -f "$HERE/rls_test.sql" bh
