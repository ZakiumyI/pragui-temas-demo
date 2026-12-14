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
	return $inicio;
}
