<?php
/**
 * Contenido de demostración: crea las páginas de Café Andén con las secciones del tema.
 *
 * Se llama desde el blueprint de Playground o con WP-CLI:
 *   wp eval 'pragui_crear_demo();'
 * Se puede ejecutar varias veces: actualiza las páginas en vez de duplicarlas.
 */

defined( 'ABSPATH' ) || exit;

function pragui_contenido_patrones( $slugs ) {
	$registro = WP_Block_Patterns_Registry::get_instance();
	$html     = '';
	foreach ( $slugs as $slug ) {
		$patron = $registro->get_registered( 'pragui/' . $slug );
		if ( $patron ) {
			$html .= $patron['content'] . "\n\n";
		}
	}
	return $html;
}

function pragui_guardar_pagina( $slug, $titulo, $contenido, $orden ) {
	$existente = get_page_by_path( $slug );
	$datos     = array(
		'post_type'    => 'page',
		'post_status'  => 'publish',
		'post_name'    => $slug,
		'post_title'   => $titulo,
		'post_content' => $contenido,
		'menu_order'   => $orden,
	);
	if ( $existente ) {
		$datos['ID'] = $existente->ID;
		$id          = wp_update_post( wp_slash( $datos ) );
	} else {
		$id = wp_insert_post( wp_slash( $datos ) );
	}
	update_post_meta( $id, '_wp_page_template', 'lienzo' );
	return $id;
}

function pragui_crear_demo() {
	update_option( 'blogname', 'Café Andén' );
	update_option( 'blogdescription', 'Café de especialidad frente al metro' );
	update_option( 'pragui_demo', 1 );

	$inicio = pragui_guardar_pagina(
		'inicio',
		'Inicio',
		pragui_contenido_patrones( array( 'hero', 'carta-tarjetas', 'galeria-cuadricula', 'resenas', 'ubicacion' ) ),
		0
	);
	pragui_guardar_pagina( 'carta', 'Carta', pragui_contenido_patrones( array( 'carta-lista' ) ), 1 );

	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );

	// Sin la página y el post de ejemplo que trae WordPress.
	foreach ( array( 'sample-page', 'pagina-ejemplo' ) as $s ) {
		$p = get_page_by_path( $s );
		if ( $p ) {
			wp_delete_post( $p->ID, true );
		}
	}
	$hola = get_posts( array( 'name' => 'hello-world', 'post_type' => 'post', 'numberposts' => 1 ) );
	if ( $hola ) {
		wp_delete_post( $hola[0]->ID, true );
	}

	update_option( 'permalink_structure', '/%postname%/' );
	flush_rewrite_rules();
	return $inicio;
}
