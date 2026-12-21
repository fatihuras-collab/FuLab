#!/bin/sh
set -eu
PORT="${PORT:-8080}"
case "$PORT" in ''|*[!0-9]*) echo 'Invalid PORT' >&2; exit 1;; esac
if [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then exit 1; fi

# Disable conflicting MPM modules
a2dismod mpm_worker mpm_event 2>/dev/null || true
a2enmod mpm_prefork 2>/dev/null || true

printf 'Listen %s\n' "$PORT" > /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:$PORT>/" /etc/apache2/sites-available/000-default.conf
cat > /etc/apache2/conf-enabled/fulab.conf <<'CONF'
ServerName localhost
# www'li adres asil adrese kalici olarak yonlenir (yol ve sorgu korunur).
# Yalnizca www.fulabtr.net icin calisir; diger alan adlarini etkilemez.
<If "%{HTTP_HOST} == 'www.fulabtr.net'">
    Redirect permanent / https://fulabtr.net/
</If>
CONF
# Yapilandirma hataliysa site kapanmasin: yonlendirmesiz haliyle devam et.
if ! apache2ctl configtest >/dev/null 2>&1; then
    echo 'fulab.conf gecersiz, yonlendirme devre disi' >&2
    printf 'ServerName localhost\n' > /etc/apache2/conf-enabled/fulab.conf
fi
exec apache2-foreground

