<?php
/**
 * Demo "Café Andén Premium": el café con la portada 3D (bloque del plugin pragui-escena).
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_cafe_premium() {
	if ( ! function_exists( 'pragui_crear_demo' ) ) {
		return new WP_Error( 'sin_tema', 'Falta activar el tema Pragui.' );
	}
	pragui_crear_demo();
	$contenido = '<!-- wp:pragui/escena-local {"align":"full"} /-->' . "\n\n" . pragui_demo_patrones( array( 'carta-lista', 'galeria-mosaico', 'resenas', 'ubicacion' ) );
	$inicio    = pragui_demo_pagina( 'inicio', 'Inicio', $contenido );
	update_option( 'page_on_front', $inicio );
	update_option( 'blogdescription', 'Café de especialidad frente al andén' );
	pragui_demo_cafe_variantes();
	return $inicio;
}

/**
 * Dos locales distintos con el mismo bloque, para mostrar cuánto se puede adaptar a cada cliente.
 */
function pragui_demo_cafe_variantes() {
	$img       = function ( $f ) {
		return pragui_img( $f );
	};
	$variantes = array(
		'otro-local-panaderia' => array(
			'Otro local: panadería',
			array(
				'nombre' => 'Panadería Molino',
				'titulo' => 'Pan de masa madre, recién salido.',
				'bajada' => 'El mismo bloque, otro local: ladrillo, baldosa hidráulica, barra al costado y vitrina de piso.',
				'local'  => array(
					'tamano'    => 'grande',
					'pared'     => array( 'estilo' => 'ladrillo', 'color' => '#b7573a' ),
					'zocalo'    => array( 'estilo' => 'madera', 'color' => '#4a3020' ),
					'piso'      => array( 'estilo' => 'hidraulico', 'color1' => '#e9dcc4', 'color2' => '#1f4a5c' ),
					'aberturas' => array( array( 'tipo' => 'puerta', 'pared' => 'fondo', 'pos' => 0.15 ), array( 'tipo' => 'ventana', 'pared' => 'fondo', 'pos' => 0.62, 'ancho' => 3 ) ),
					'puerta'    => array( 'estilo' => 'madera', 'color' => '#4a3020' ),
					'barra'     => array( 'pared' => 'izquierda', 'lado' => 'centro', 'largo' => 4, 'color' => '#c49a6c', 'listones' => '#8a5a36' ),
					'vitrina'   => array( 'ubicacion' => 'piso', 'productos' => array( 'pan', 'pan', 'empanada', 'empanada', 'galleta', 'dona' ) ),
					'mesas'     => array( 'estilo' => 'madera', 'cantidad' => 3, 'color' => '#c49a6c', 'sillas' => '#4a3020' ),
					'letrero'   => array( 'mostrar' => true, 'pared' => 'fondo', 'pos' => 0.62, 'fondo' => '#c8962e', 'texto' => '#1d1d1f' ),
					'reloj'     => array( 'mostrar' => true, 'pared' => 'fondo', 'pos' => 0.9 ),
					'repisas'   => array( 'mostrar' => false ),
					'lamparas'  => array( 'color' => '#c8962e' ),
					'alfombra'  => array( 'mostrar' => false ),
					'plantas'   => 2,
				),
			),
		),
		'otro-local-brunch'    => array(
			'Otro local: brunch',
			array(
				'nombre' => 'Brunch Rosa',
				'titulo' => 'Brunch todo el día.',
				'bajada' => 'El mismo bloque, otro local: paredes rosadas, piso ajedrez, mesa larga, puerta doble y cuadros con fotos reales.',
				'local'  => array(
					'pared'     => array( 'estilo' => 'liso', 'color' => '#c98b8b' ),
					'zocalo'    => array( 'estilo' => 'azulejo', 'color' => '#f1e9db' ),
					'piso'      => array( 'estilo' => 'baldosa', 'color1' => '#f1e9db', 'color2' => '#1d1d1f' ),
					'aberturas' => array( array( 'tipo' => 'ventana', 'pared' => 'izquierda', 'pos' => 0.3, 'ancho' => 2 ), array( 'tipo' => 'puerta', 'pared' => 'izquierda', 'pos' => 0.82 ) ),
					'puerta'    => array( 'estilo' => 'doble', 'color' => '#1f4a5c' ),
					'vista'     => array( 'tren' => false ),
					'barra'     => array( 'pared' => 'fondo', 'lado' => 'inicio', 'largo' => 3.4, 'color' => '#f1e9db', 'listones' => '#c98b8b' ),
					'maquina'   => array( 'color' => '#c98b8b' ),
					'vitrina'   => array( 'ubicacion' => 'barra-inicio', 'productos' => array( 'torta', 'torta', 'dona', 'muffin' ) ),
					'mesas'     => array( 'estilo' => 'larga', 'cantidad' => 1, 'color' => '#f1e9db', 'sillas' => '#c8962e' ),
					'letrero'   => array( 'mostrar' => true, 'pared' => 'fondo', 'pos' => 0.8, 'fondo' => '#1f4a5c', 'texto' => '#f1e9db' ),
					'reloj'     => array( 'mostrar' => false ),
					'repisas'   => array( 'mostrar' => true, 'pared' => 'fondo', 'pos' => 0.8 ),
					'afiches'   => array(
						array( 'foto' => $img( 'galeria-2.jpg' ), 'pared' => 'izquierda', 'pos' => 0.56, 'alto' => 1.9, 'tamano' => 'mediano', 'marco' => '#c8962e' ),
						array( 'foto' => $img( 'carta-latte.jpg' ), 'pared' => 'fondo', 'pos' => 0.6, 'alto' => 2.2, 'tamano' => 'chico', 'marco' => '#f1e9db' ),
					),
					'lamparas'  => array( 'color' => '#f1e9db' ),
					'alfombra'  => array( 'mostrar' => true, 'color' => '#1f4a5c' ),
					'plantas'   => 3,
				),
			),
		),
	);
	$orden = 10;
	foreach ( $variantes as $slug => list( $titulo, $atributos ) ) {
		$atributos['align'] = 'full';
		$atributos['modo']  = 'dia';
		$bloque             = '<!-- wp:pragui/escena-local ' . wp_json_encode( $atributos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . ' /-->';
		pragui_demo_pagina( $slug, $titulo, $bloque, 'lienzo', $orden++ );
	}
}
