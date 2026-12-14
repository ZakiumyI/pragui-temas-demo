# pragui-temas-demo

Moldes de sitios web de Pragui, hechos con WordPress. Un solo tema (`pragui/`) con:

- **Variaciones de estilo**: Clásico, Moderno, Nocturno y Minimal (comercio), y Salvia, Bruma y Marea (salud y consultas). Cambian colores, tipografías, bordes y la forma de las fotos; el contenido es el mismo. Cada demo elige cuáles muestra en su barra de estilos (opción `pragui_estilos_demo`).
- **Secciones intercambiables (patrones)**: portada, carta, galería, reseñas, ubicación. Cada una tiene versiones (por ejemplo, galería en cuadrícula, mosaico o carrusel).

Moldes:

| Molde | Modelo | Ver en Playground |
|---|---|---|
| Café Andén | Pedir en el local | `?blueprint-url=…/blueprint.json` |
| Nébula Ropa | Tienda por WhatsApp (WooCommerce) | `?blueprint-url=…/blueprint-tienda.json` |
| Café Andén Premium | Pedir en el local, con portada 3D | `?blueprint-url=…/blueprint-cafe-premium.json` |
| Trazo | Tienda premium: vitrina a pantalla completa con productos en 3D | `?blueprint-url=…/blueprint-vitrina.json` |
| Valentina Soto, psicóloga | Agendar: web profesional con reserva de horas | `?blueprint-url=…/blueprint-psicologa.json` |
| Carolina Méndez, corredora | Contactar: propiedades disponibles en lista y mapa, fichas con "Agendar una visita" y tasación | `?blueprint-url=…/blueprint-corredora.json` |
| Carolina Méndez Premium | Además, recorrido 3D al atardecer por las propiedades disponibles | `?blueprint-url=…/blueprint-corredora-premium.json` |
| Marcela Fuentes, información | Página de presentación de una corredora (persona ficticia): casas en venta y vendidas en tarjetas, fichas con visor de fotos, pasos, trayectoria y testimonios. Paleta Costa | `?blueprint-url=…/blueprint-informacion.json` |
| Zakiumy (portafolio premium) | Información premium: la página en capas a pantalla completa sobre un campo de partículas que cambia de forma (galaxia, cúmulo, retícula, órbitas, planeta, estrellas), con luces que siguen el cursor. Plugin pragui-capas | `?blueprint-url=…/blueprint-informacion-premium.json` |
| Valentina Soto Premium | Agendar como película: la página es un recorrido por un paisaje 3D que se despeja, con la agenda al final del camino | `?blueprint-url=…/blueprint-psicologa-premium.json` |

Además del tema hay dos plugins propios en `plugins/`:

- **pragui-whatsapp**: el cliente arma su pedido y al terminar lo envía por WhatsApp ya escrito. El pedido queda en WooCommerce → Pedidos como "En espera" y el stock queda reservado. Agrega "Preguntar por WhatsApp" en cada producto (con la talla y el color elegidos) y adapta el formulario de compra a Chile (sin código postal, con Región y Comuna). Se configura en WooCommerce → WhatsApp.
- **pragui-escena** (plan premium): bloque "Escena 3D del local". El local en 3D, modelado por código con three.js: se recorre arrastrando, cambia de día a noche según la hora (con botón para cambiar), el reloj marca la hora real y tiene puntos que abren la carta, el horario y cómo llegar. Si el equipo no puede mostrar 3D, se ve la foto de portada.
  - **Se adapta a cada local desde el editor, con vista previa 3D en vivo:** tamaño; paredes (lisa, ladrillo, azulejo, madera o foto de la pared real) y zócalo; piso (madera, ajedrez, hidráulico, cemento o foto); ventanas y puertas en cualquier pared (3 estilos de puerta); lo que se ve por la ventana (foto real, calle genérica o andén con tren); barra en cualquier pared y posición, con sus colores; vitrina sobre la barra, de piso o sin vitrina, con sus productos; mesas (bistró, madera, altas o mesa larga) que se acomodan solas; letrero con nombre o logo; reloj, repisas, plantas, alfombra y afiches con fotos reales.
  - La demo trae dos locales de ejemplo hechos con el mismo bloque: *Otro local: panadería* y *Otro local: brunch*.
  - Código: `src/local.js` arma el local, `src/piezas.js` los muebles, `src/texturas.js` las texturas y `src/escena.js` la cámara, la luz y los puntos. Para compilar: `cd plugins/pragui-escena && npm install && npm run build`.
- **pragui-vitrina** (plan premium, requiere WooCommerce): bloque "Vitrina de productos". Cada producto destacado ocupa la pantalla completa; al elegir color cambia el fondo y la foto o el modelo 3D; se elige talla y se agrega al carrito sin salir de la portada. Los modelos 3D (.glb) se cargan solo cuando el producto se acerca a la pantalla. En cada producto, el recuadro "Vitrina" define el modelo 3D y los colores (`Color | fondo | texto | variante 3D | muestra`). Usa model-viewer de Google (licencia Apache 2.0, en `vendor/`).
- **pragui-agenda**: reserva de horas para profesionales (psicología, kinesiología, nutrición, estética...). Bloque "Agenda de horas": el paciente elige tipo de atención, presencial u online, día y hora, y reserva con nombre, correo y teléfono. Le llega un correo con su hora y un enlace para ver o cancelar; puede agregarla a su calendario (.ics). La profesional recibe un aviso y ve sus citas en el panel (Citas), donde las confirma o cancela. Horario semanal, servicios, precios, días sin atención y anticipación mínima se configuran en Citas → Horario y servicios. Bloque "Próxima hora disponible" para la portada. Protección básica contra robots (campo trampa y máximo 5 reservas por hora por conexión). Los datos de pacientes no salen por la API pública de WordPress.
- **pragui-propiedades**: para corredores de propiedades. Menú "Propiedades" con precio en UF, comuna, tipo, dormitorios, baños, m², estado (disponible, reservada, vendida), etiqueta, fotos y ubicación (en el mapa se muestra a unos 100 m, para cuidar a los dueños, salvo que se marque la exacta).
  - **Propiedades: mapa y lista**: las disponibles con filtros y un mapa con su precio (MapLibre + OpenFreeMap, gratis y sin clave, recoloreado con la paleta del sitio); las vendidas de fondo como respaldo. Si el mapa no carga, se dibuja un plano de respaldo.
  - **Ficha** de cada propiedad (plantilla propia, sirve con cualquier tema de bloques): fotos, datos, ubicación aproximada, "Agendar una visita" y WhatsApp.
  - **Tasar mi propiedad**: formulario para quien quiere vender. Las consultas llegan por correo y quedan en Propiedades → Consultas.
  - **Premium · recorrido 3D**: el barrio al atardecer con los edificios reales; al bajar, la cámara vuela de propiedad en propiedad y aparece su ficha.
  - Para compilar: `cd plugins/pragui-propiedades && npm install && npm run build`. El mapa (~1 MB) se carga solo cuando está por aparecer en pantalla.
  - Las fotos de la demo son ilustraciones; reemplazar por fotos reales.
- **pragui-calma** (plan premium para consultas): dos bloques que toman los colores de la paleta activa.
  - **Respira conmigo**: portada con una burbuja 3D que respira lento. Con el botón guía una respiración de un minuto (inhala, sostén, exhala, con anillo de progreso) y al terminar invita a agendar. Ritmos 4-4-6, 4-7-8 o caja. Sin 3D se ve un círculo que respira igual.
  - **Camino**: los pasos para empezar sobre un paisaje con niebla; al bajar por la página se avanza por el sendero, la niebla se despeja y amanece, y aparece cada paso. Con "reducir movimiento" o sin 3D se ve como una lista normal de pasos.
  - **Recorrido**: la página completa como película. El paisaje queda fijo de fondo y cada capítulo (un grupo con la clase `capitulo` y su contenido en un grupo `capitulo-panel`) es un tramo del sendero: se parte antes del amanecer en la niebla, va aclarando, aparece el bosque y al final del camino está la consulta, una casita con la ventana encendida, donde se agenda. Mapa de capítulos a la derecha. Tipos de capítulo (clases en el grupo):
    - `capitulo--niebla`: sin tarjeta; el texto sale de la niebla, se queda mientras el paisaje avanza y se vuelve a disolver.
    - `capitulo--palabras`: la lista del capítulo se convierte en palabras que aparecen una a una junto al camino; al tocar una se abre su frase (la parte en **negrita** es la palabra, el resto la frase).
    - Sin clase extra: tarjeta (`capitulo--derecha` la pone a la derecha, `capitulo--ancho` la hace ancha, como la agenda). Los capítulos se editan como bloques normales (patrón "Recorrido de la consulta"). Con "reducir movimiento" o sin 3D se ve como secciones normales.
  - Código en `src/` (three.js, shaders propios). Para compilar: `cd plugins/pragui-calma && npm install && npm run build`.
- **pragui-capas** (plan premium para portafolios y páginas de presentación): bloque "Capas". Cada capa ocupa la pantalla y la siguiente sube por encima mientras la anterior se aleja. De fondo, un campo de partículas (three.js) cambia de forma con cada capa según su clase: `forma-galaxia`, `forma-cumulo`, `forma-reticula`, `forma-anillo`, `forma-esfera` o `forma-estrellas`. El cursor ilumina las partículas y las tarjetas (`capa-tarjeta`); los titulares con `capa-gigante` se encienden con un barrido de luz. Toma los colores de la paleta (con paletas claras invierte el fondo). Con movimiento reducido o sin WebGL se ve como secciones normales. Tipografía Big Shoulders Display (OFL) incluida.
- **pragui-demos**: crea el contenido de las demos (productos, fotos, ajustes). No se instala en sitios de clientes.

## Verlo sin instalar nada

Abre uno de estos enlaces en Chrome o Firefox (tardan unos segundos; la tienda, cerca de un minuto, porque crea 157 variantes):

- Café: https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/ZakiumyI/pragui-temas-demo/main/blueprint.json
- Tienda: https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/ZakiumyI/pragui-temas-demo/main/blueprint-tienda.json

La demo de la tienda usa el WhatsApp de Pragui (+56 9 3559 3285): un pedido de prueba llega de verdad a ese número. Para cambiarlo: WooCommerce → WhatsApp.

Monta WordPress con el tema y el contenido del café, en tu navegador. Lo que cambies ahí **se pierde al cerrar la pestaña**: sirve para mirar y probar, no para guardar.

Dentro del sitio:

| Quieres ver | Dirección |
|---|---|
| Otra variación | agrega `?estilo=clasico`, `?estilo=moderno` o `?estilo=nocturno` (o usa la barra azul abajo a la izquierda) |
| Una sola sección, sin encabezado ni pie | `/?pragui_patron=galeria-mosaico` (sirve para el botón "Ver ejemplos" de la tienda de créditos) |
| Una sección con otra variación | `/?pragui_patron=carta-pizarra&estilo=nocturno` |
| El panel | `/wp-admin` (ya entras con sesión iniciada) |

Secciones disponibles para `pragui_patron`: `hero`, `carta-lista`, `carta-tarjetas`, `carta-pizarra`, `galeria-cuadricula`, `galeria-mosaico`, `galeria-carrusel`, `resenas`, `ubicacion`.

La barra de estilos y el cambio por URL solo funcionan en sitios demo (opción `pragui_demo`). En el sitio de un cliente no aparecen.

## Cómo está armado

```
pragui/
  theme.json          colores, tipografías y espaciados base (= Clásico)
  styles/             variaciones: clasico.json, moderno.json, nocturno.json
  style.css           detalles que theme.json no cubre (carta con puntos, mosaico, carrusel, WhatsApp)
  functions.php       cambio de estilo en demos y vista de una sola sección
  patterns/           secciones intercambiables
  parts/              encabezado y pie
  templates/          plantillas de página ("Lienzo" = secciones a todo el ancho)
  inc/carta.php       carta de ejemplo (la usan las 3 versiones de carta)
  inc/demo.php        crea las páginas Inicio y Carta con las secciones
  assets/fonts/       tipografías incluidas (no dependen de Google Fonts)
  assets/img/         fotos de ejemplo
```

## Cómo edita el dueño

- **Textos, precios y platos**: Páginas → Carta → editar. Cada línea de la carta es un bloque normal.
- **Agregar una sección**: en el editor, botón `+` → Patrones → categorías "Pragui: ...".
- **Cambiar de estilo**: Apariencia → Editor → Estilos.

## Fotos

Las de `assets/img/` están generadas con IA. Para cambiarlas, usa **el mismo nombre de archivo** y una proporción parecida:

| Archivo | Proporción | Qué mostrar |
|---|---|---|
| `hero.jpg` | 6:5 | capuchino sobre la barra, luz de mañana |
| `carta-capuchino.jpg` | 4:3 | capuchino visto desde arriba |
| `carta-latte.jpg` | 4:3 | latte en vaso de vidrio |
| `carta-croissant.jpg` | 4:3 | croissant de mantequilla en plato |
| `carta-tostada.jpg` | 4:3 | tostada de masa madre con palta y huevo |
| `galeria-1.jpg` | 1:1 | barra del café con máquina de espresso |
| `galeria-2.jpg` | 3:4 | capuchino con arte latte en las manos de alguien |
| `galeria-3.jpg` | 1:1 | vitrina de pastelería |
| `galeria-4.jpg` | 4:3 | mesas junto a una ventana |
| `galeria-5.jpg` | 1:1 | granos de café tostado de cerca |
| `galeria-6.jpg` | 1:1 | bandeja de croissants recién horneados |

Guárdalas en JPG de unos 1200 px de ancho como máximo (menos de 250 KB cada una) para que el sitio cargue rápido.

## Después de cambiar el tema

Los enlaces de Playground usan los `.zip`, no las carpetas. Después de cada cambio, corre `./empaquetar.sh` y sube los zip en el mismo commit; si no, Playground sigue mostrando la versión anterior. Esos mismos zip se suben en WordPress (Apariencia → Temas → Subir tema, y Plugins → Añadir nuevo → Subir plugin).

Al cambiar patrones del tema, sube también el número de `Version:` en `pragui/style.css`: WordPress guarda en caché la lista de secciones y solo la vuelve a leer cuando cambia la versión.

## Créditos de los modelos 3D de la demo Trazo

De [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets): zapatilla "Materials Variants Shoe" de Shopify (CC BY 4.0, exige mencionar al autor, como hace la demo al pie de la portada); "Water Bottle" y "BoomBox" de Microsoft (CC0). Se optimizaron con gltf-transform (texturas WebP de 1024 px).

## Qué no va en este repo

Este repo es público. Nunca subas claves de Mercado Pago o Webpay, accesos al hosting, ni datos de clientes reales.
