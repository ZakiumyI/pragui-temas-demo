<?php
/**
 * Demo "Marcela Fuentes, corredora de propiedades" (molde Información, estándar). Persona, casas y clientes ficticios.
 * Página de presentación: casas en tarjetas (sin mapa), cómo trabaja, trayectoria, testimonios y contacto.
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_informacion() {
	if ( ! function_exists( 'pragui_img' ) ) {
		return new WP_Error( 'sin_tema', 'Falta activar el tema Pragui.' );
	}
	if ( ! function_exists( 'pragui_prop_datos' ) ) {
		return new WP_Error( 'sin_plugin', 'Falta activar el plugin Pragui · Propiedades.' );
	}
	update_option( 'blogname', 'Marcela Fuentes' );
	update_option( 'blogdescription', 'Corredora de propiedades en Valparaíso, Viña del Mar, Concón y Quilpué' );
	update_option( 'timezone_string', 'America/Santiago' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_demo_info_foto', 'propiedades/casa-5.webp' );
	update_option( 'pragui_estilo_defecto', 'costa' );
	update_option( 'pragui_estilos_demo', array( 'costa', 'catastro', 'plaza', 'minimal' ) );
	update_option(
		'pragui_prop',
		array_merge(
			pragui_prop_ajustes(),
			array(
				'corredora' => 'Marcela Fuentes',
				'zona'      => 'Valparaíso, Viña del Mar, Concón y Quilpué',
				'whatsapp'  => '56900000000',
				'correo'    => get_option( 'admin_email' ),
			)
		)
	);

	if ( ! get_posts( array( 'post_type' => 'propiedad', 'post_status' => 'any', 'numberposts' => 1 ) ) ) {
		pragui_demo_informacion_propiedades();
	}

	$contenido = pragui_demo_patrones( array( 'info-portada', 'info-propiedades', 'info-proceso', 'info-sobre-mi', 'info-testimonios', 'info-contacto' ) );
	$inicio    = pragui_demo_pagina( 'inicio', 'Inicio', $contenido );
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );
	foreach ( get_posts( array( 'post_type' => array( 'page', 'post' ), 'numberposts' => -1, 'exclude' => array( $inicio ), 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}

	$menu = pragui_demo_menu(
		'Menú información',
		array(
			'Casas en venta' => '#propiedades',
			'Cómo trabajo'   => '#proceso',
			'Sobre mí'       => '#sobre',
			'Contacto'       => '#contacto',
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"right"}} -->
<div class="wp-block-group"><!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /-->

<!-- wp:buttons {"className":"boton-agendar"} -->
<div class="wp-block-buttons boton-agendar"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://wa.me/56900000000">WhatsApp</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);
	flush_rewrite_rules();
	return $inicio;
}

/** Casas ficticias con las ilustraciones de fotos/propiedades: 3 en venta (una sin precio) y 3 vendidas. */
function pragui_demo_informacion_propiedades() {
	$foto  = fn( $f ) => pragui_demo_foto( $f, '', 'fotos/propiedades' );
	$int   = array( $foto( 'interior-1.webp' ), $foto( 'interior-2.webp' ), $foto( 'interior-3.webp' ) );
	$casas = array(
		array( 'Casa con vista al mar en Cerro Alegre', 'Valparaíso', 'Cerro Alegre', 'disponible', 6900, 3, 2, 'casa-2.webp', 'Casa de dos pisos restaurada, con terraza mirando a la bahía. A pasos de los paseos y ascensores del cerro.', "Vista al mar\nTerraza\nRestaurada" ),
		array( 'Casa familiar en Reñaca Alto', 'Viña del Mar', 'Reñaca Alto', 'disponible', 0, 4, 2, 'casa-6.webp', 'Casa amplia con patio, quincho y estacionamiento para dos autos. Cerca de colegios y locomoción.', "Patio con quincho\nEstacionamiento doble\nCerca de colegios" ),
		array( 'Casa de un piso en Quilpué centro', 'Quilpué', '', 'disponible', 4200, 3, 1, 'casa-1.webp', 'Casa de un piso, luminosa, a cuatro cuadras de la estación del Metro Valparaíso.', "Un piso\nCerca del metro" ),
		array( 'Casa vendida en Concón', 'Concón', '', 'vendida', 0, 3, 2, 'casa-3.webp', '', '' ),
		array( 'Casa vendida en Viña del Mar', 'Viña del Mar', '', 'vendida', 0, 3, 2, 'casa-4.webp', '', '' ),
		array( 'Casa vendida en Valparaíso', 'Valparaíso', '', 'vendida', 0, 2, 1, 'casa-5.webp', '', '' ),
	);
	foreach ( $casas as $i => $c ) {
		list( $titulo, $comuna, $sector, $estado, $uf, $dorm, $banos, $f, $texto, $carac ) = $c;
		$id = wp_insert_post(
			array(
				'post_type'    => 'propiedad',
				'post_status'  => 'publish',
				'post_title'   => $titulo,
				'post_content' => $texto ? '<!-- wp:paragraph --><p>' . esc_html( $texto ) . '</p><!-- /wp:paragraph -->' : '',
				'menu_order'   => $i,
			)
		);
		$portada = $foto( $f );
		if ( $portada ) {
			set_post_thumbnail( $id, $portada );
		}
		$meta = array( 'estado' => $estado, 'tipo' => 'casa', 'comuna' => $comuna, 'sector' => $sector, 'precio_uf' => $uf ? $uf : '', 'dormitorios' => $dorm, 'banos' => $banos, 'caracteristicas' => $carac, 'dias_venta' => 'vendida' === $estado ? 30 + $i * 9 : '' );
		if ( 'vendida' !== $estado ) {
			$meta['galeria'] = implode( ',', array_filter( array_merge( array( $foto( 'casa-' . ( ( $i + 3 ) % 6 + 1 ) . '.webp' ) ), $int ) ) );
		}
		foreach ( $meta as $k => $v ) {
			update_post_meta( $id, '_' . $k, $v );
		}
	}
}
