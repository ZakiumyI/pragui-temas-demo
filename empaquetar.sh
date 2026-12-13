#!/usr/bin/env bash
# Arma los .zip listos para subir a WordPress (y que usan los enlaces de Playground):
#   pragui.zip           el tema
#   pragui-whatsapp.zip  plugin de pedidos por WhatsApp
#   pragui-demos.zip     contenido de las demos (solo para sitios de demostración)
# Córrelo después de cada cambio y sube los zip en el mismo commit.
set -euo pipefail
cd "$(dirname "$0")"
rm -f pragui.zip pragui-whatsapp.zip pragui-demos.zip
zip -rq pragui.zip pragui -x '*.DS_Store'
(cd plugins && zip -rq ../pragui-whatsapp.zip pragui-whatsapp -x '*.DS_Store')
(cd plugins && zip -rq ../pragui-demos.zip pragui-demos -x '*.DS_Store')
du -h pragui.zip pragui-whatsapp.zip pragui-demos.zip
