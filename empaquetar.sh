#!/usr/bin/env bash
# Arma pragui.zip (el tema listo para subir a WordPress o para Playground).
# Córrelo después de cada cambio en pragui/ y sube el zip junto con el cambio.
set -euo pipefail
cd "$(dirname "$0")"
rm -f pragui.zip
zip -rq pragui.zip pragui -x '*.DS_Store'
echo "pragui.zip listo ($(du -h pragui.zip | cut -f1))"
