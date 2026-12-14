#!/usr/bin/env bash
# Arma los .zip listos para subir a WordPress (y que usan los enlaces de Playground):
#   pragui.zip           el tema
#   pragui-whatsapp.zip  plugin de pedidos por WhatsApp
#   pragui-demos.zip     contenido de las demos (solo para sitios de demostración)
#   pragui-vitrina.zip   vitrina de productos a pantalla completa con 3D (plan premium)
#   pragui-agenda.zip    agenda de horas para profesionales (psicólogas, kine, nutrición...)
#   pragui-calma.zip     premium para consultas: Respira conmigo y Camino. Antes: cd plugins/pragui-calma && npm install && npm run build
#   pragui-capas.zip     premium para portafolios: capas a pantalla completa con partículas. Antes: cd plugins/pragui-capas && npm install && npm run build
#   pragui-escena.zip    portada 3D del local (plan premium). Antes: cd plugins/pragui-escena && npm install && npm run build
# Córrelo después de cada cambio y sube los zip en el mismo commit.
set -euo pipefail
cd "$(dirname "$0")"
rm -f pragui-capas.zip pragui-propiedades.zip pragui.zip pragui-whatsapp.zip pragui-demos.zip pragui-escena.zip pragui-vitrina.zip pragui-agenda.zip pragui-calma.zip
zip -rq pragui.zip pragui -x '*.DS_Store'
(cd plugins && zip -rq ../pragui-whatsapp.zip pragui-whatsapp -x '*.DS_Store')
(cd plugins && zip -rq ../pragui-demos.zip pragui-demos -x '*.DS_Store')
(cd plugins && zip -rq ../pragui-escena.zip pragui-escena -x '*.DS_Store' 'pragui-escena/node_modules/*' 'pragui-escena/package-lock.json')
(cd plugins && zip -rq ../pragui-vitrina.zip pragui-vitrina -x '*.DS_Store')
(cd plugins && zip -rq ../pragui-agenda.zip pragui-agenda -x '*.DS_Store')
(cd plugins && zip -rq ../pragui-propiedades.zip pragui-propiedades -x '*.DS_Store' 'pragui-propiedades/node_modules' 'pragui-propiedades/node_modules/*' 'pragui-propiedades/package-lock.json')
(cd plugins && zip -rq ../pragui-calma.zip pragui-calma -x '*.DS_Store' 'pragui-calma/node_modules' 'pragui-calma/node_modules/*' 'pragui-calma/package-lock.json')
(cd plugins && zip -rq ../pragui-capas.zip pragui-capas -x '*.DS_Store' 'pragui-capas/node_modules' 'pragui-capas/node_modules/*' 'pragui-capas/package-lock.json')
du -h pragui-capas.zip pragui.zip pragui-whatsapp.zip pragui-demos.zip pragui-escena.zip pragui-vitrina.zip pragui-agenda.zip pragui-calma.zip
