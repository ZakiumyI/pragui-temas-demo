<?php
/**
 * Plugin Name: Pragui · Contenido de demostración
 * Description: Crea los sitios de ejemplo de Pragui (productos, fotos, páginas y ajustes). Solo para demos: no se instala en sitios de clientes.
 * Version: 0.1.0
 * Author: Pragui
 * Requires PHP: 7.4
 * License: GPLv2 or later
 *
 * Uso (Playground o WP-CLI):  pragui_demo_tienda();
 * Se puede correr varias veces: actualiza en vez de duplicar.
 */

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/inc/tienda.php';
require_once __DIR__ . '/inc/cafe.php';
require_once __DIR__ . '/inc/vitrina.php';
require_once __DIR__ . '/inc/psicologa.php';
require_once __DIR__ . '/inc/corredora.php';
require_once __DIR__ . '/inc/informacion.php';

/** Sube una foto de este plugin a la biblioteca de medios (una sola vez) y devuelve su ID. */
function pragui_demo_foto( $ruta_relativa, $titulo = '', $carpeta = 'fotos' ) {
	$existente = get_posts(
		array(
			'post_type'   => 'attachment',
			'meta_key'    => '_pragui_demo_foto',
			'meta_value'  => $ruta_relativa,
			'numberposts' => 1,
			'fields'      => 'ids',
		)
	);
	if ( $existente ) {
		return (int) $existente[0];
	}
	$origen = __DIR__ . '/' . $carpeta . '/' . $ruta_relativa;
	if ( ! file_exists( $origen ) ) {
		return 0;
	}
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$subida = wp_upload_bits( basename( $origen ), null, file_get_contents( $origen ) ); // phpcs:ignore
	if ( ! empty( $subida['error'] ) ) {
		return 0;
	}
	$id = wp_insert_attachment(
		array(
			'post_mime_type' => wp_check_filetype( $subida['file'] )['type'],
			'post_title'     => $titulo ? $titulo : basename( $origen ),
			'post_status'    => 'inherit',
		),
		$subida['file']
	);
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $subida['file'] ) );
	update_post_meta( $id, '_pragui_demo_foto', $ruta_relativa );
	if ( $titulo ) {
		update_post_meta( $id, '_wp_attachment_image_alt', $titulo );
	}
	return $id;
}

/** Crea o actualiza una página por su slug. */
/** URL de una foto de demo (la importa a la biblioteca la primera vez). */
function pragui_demo_url_foto( $ruta ) {
	$id = pragui_demo_foto( basename( $ruta ), '', 'fotos/' . dirname( $ruta ) );
	return $id ? wp_get_attachment_image_url( $id, 'large' ) : '';
}

function pragui_demo_pagina( $slug, $titulo, $contenido, $plantilla = 'lienzo', $orden = 0 ) {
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
	}
	$id = $existente ? wp_update_post( wp_slash( $datos ) ) : wp_insert_post( wp_slash( $datos ) );
	if ( $plantilla ) {
		update_post_meta( $id, '_wp_page_template', $plantilla );
	}
	return $id;
}

/**
 * Contenido de varios patrones del tema, uno tras otro.
 * Se leen los archivos en este momento (no la copia que WordPress registró al cargar),
 * para que los enlaces salgan con las direcciones que la demo acaba de configurar.
 */
function pragui_demo_patrones( $slugs ) {
	$html = '';
	foreach ( $slugs as $slug ) {
		$archivo = get_theme_file_path( 'patterns/' . $slug . '.php' );
		if ( file_exists( $archivo ) ) {
			ob_start();
			include $archivo;
			$html .= trim( ob_get_clean() ) . "\n\n";
		}
	}
	return $html;
}

/** Guarda un encabezado propio para este sitio (como si se hubiera editado en el editor del sitio). */
function pragui_demo_encabezado( $contenido ) {
	$tema = get_stylesheet();
	$prev = get_posts(
		array(
			'post_type'   => 'wp_template_part',
			'name'        => 'header',
			'tax_query'   => array( array( 'taxonomy' => 'wp_theme', 'field' => 'name', 'terms' => $tema ) ), // phpcs:ignore
			'numberposts' => 1,
			'post_status' => 'any',
		)
	);
	$datos = array(
		'post_type'    => 'wp_template_part',
		'post_status'  => 'publish',
		'post_name'    => 'header',
		'post_title'   => 'Encabezado',
		'post_content' => $contenido,
	);
	if ( $prev ) {
		$datos['ID'] = $prev[0]->ID;
	}
	$id = $prev ? wp_update_post( wp_slash( $datos ) ) : wp_insert_post( wp_slash( $datos ) );
	wp_set_object_terms( $id, $tema, 'wp_theme' );
	wp_set_object_terms( $id, 'header', 'wp_template_part_area' );
	return $id;
}

/** Menú de navegación guardado (lo usa el bloque Navegación con "ref"). */
function pragui_demo_menu( $titulo, $enlaces ) {
	$html = '';
	foreach ( $enlaces as $texto => $url ) {
		$html .= sprintf( '<!-- wp:navigation-link {"label":"%s","url":"%s","kind":"custom"} /-->', esc_attr( $texto ), esc_url( $url ) );
	}
	$prev  = get_posts( array( 'post_type' => 'wp_navigation', 'title' => $titulo, 'numberposts' => 1, 'post_status' => 'any' ) );
	$prev  = $prev ? $prev[0] : null;
	$datos = array(
		'post_type'    => 'wp_navigation',
		'post_status'  => 'publish',
		'post_title'   => $titulo,
		'post_content' => $html,
	);
	if ( $prev ) {
		$datos['ID'] = $prev->ID;
		return wp_update_post( wp_slash( $datos ) );
	}
	return wp_insert_post( wp_slash( $datos ) );
}
