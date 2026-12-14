<?php
/**
 * Demo "Carolina Méndez, corredora de propiedades" (plugin pragui-propiedades). Persona, casas y ventas ficticias.
 * Estándar: mapa con lista de disponibles. Premium: además, el recorrido 3D por el barrio.
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_corredora( $premium = false ) {
	if ( ! function_exists( 'pragui_img' ) ) {
		return new WP_Error( 'sin_tema', 'Falta activar el tema Pragui.' );
	}
	if ( ! function_exists( 'pragui_prop_datos' ) ) {
		return new WP_Error( 'sin_plugin', 'Falta activar el plugin Pragui · Propiedades.' );
	}
	update_option( 'blogname', 'Carolina Méndez' );
	update_option( 'blogdescription', 'Corredora de propiedades en Ñuñoa y La Reina' );
	update_option( 'timezone_string', 'America/Santiago' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_estilo_defecto', 'atardecer' );
	update_option( 'pragui_estilos_demo', array( 'atardecer', 'catastro', 'plaza', 'minimal' ) );
	update_option(
		'pragui_prop',
		array_merge(
			pragui_prop_ajustes(),
			array(
				'corredora' => 'Carolina Méndez',
				'zona'      => 'Ñuñoa y La Reina',
				'whatsapp'  => '56900000000',
				'correo'    => get_option( 'admin_email' ),
			)
		)
	);

	if ( ! get_posts( array( 'post_type' => 'propiedad', 'post_status' => 'any', 'numberposts' => 1 ) ) ) {
		pragui_demo_corredora_propiedades();
	}

	if ( $premium ) {
		$contenido = '<!-- wp:pragui/propiedades-recorrido /-->' . "\n\n" . '<!-- wp:pragui/propiedades-mapa {"titulo":"Todas las propiedades disponibles","nivel":2} /-->' . "\n\n";
	} else {
		$contenido = '<!-- wp:pragui/propiedades-mapa /-->' . "\n\n";
	}
	$contenido .= pragui_demo_patrones( array( 'prop-como-trabajo' ) ) . '<!-- wp:pragui/tasacion /-->' . "\n\n" . pragui_demo_patrones( array( 'prop-contacto' ) );
	$inicio     = pragui_demo_pagina( 'inicio', 'Inicio', $contenido );
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );
	foreach ( get_posts( array( 'post_type' => array( 'page', 'post' ), 'numberposts' => -1, 'exclude' => array( $inicio ), 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}

	$menu = pragui_demo_menu(
		'Menú corredora',
		array(
			'Disponibles'  => '#disponibles',
			'Cómo trabajo' => '#como-trabajo',
			'Contacto'     => '#contacto',
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"right"}} -->
<div class="wp-block-group"><!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /-->

<!-- wp:buttons {"className":"boton-agendar"} -->
<div class="wp-block-buttons boton-agendar"><!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#vender">Vender mi casa</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);
	flush_rewrite_rules();
	return $inicio;
}

function pragui_demo_corredora_premium() {
	return pragui_demo_corredora( true );
}

/** Propiedades ficticias: 6 disponibles con fotos (ilustraciones) y 16 vendidas. */
function pragui_demo_corredora_propiedades() {
	$foto = fn( $f ) => pragui_demo_foto( $f, '', 'fotos/propiedades' );
	$int  = array( $foto( 'interior-1.webp' ), $foto( 'interior-2.webp' ), $foto( 'interior-3.webp' ) );
	$disp = array(
		array( 'Casa con patio grande cerca de Plaza Ñuñoa', 'casa', 'Ñuñoa', 7900, 3, 2, 120, 380, -33.4561, -70.5975, 'casa-1.webp', 'Nueva', 'Casa de un piso, luminosa, con patio de 200 m² y árboles frutales. A pasos de Plaza Ñuñoa, colegios y metro.' ),
		array( 'Casa moderna en La Reina alta', 'casa', 'La Reina', 12500, 4, 3, 180, 520, -33.4412, -70.5428, 'casa-2.webp', '', 'Arquitectura contemporánea con grandes ventanales, cocina abierta y quincho. Barrio tranquilo, cerca del Parque Mahuida.' ),
		array( 'Departamento con terraza en Providencia', 'departamento', 'Providencia', 6200, 2, 2, 78, 0, -33.4317, -70.6089, 'casa-4.webp', 'Rebajada', 'Piso 7 con terraza al oriente, bodega y estacionamiento. Edificio con piscina, a cuatro cuadras del metro.' ),
		array( 'Casa de dos pisos en Villa Frei', 'casa', 'Ñuñoa', 9300, 4, 2, 150, 300, -33.4652, -70.5913, 'casa-3.webp', '', 'Casa de dos pisos en barrio residencial, con living-comedor amplio, escritorio y patio con pasto.' ),
		array( 'Casa en esquina con jardín', 'casa', 'La Reina', 8400, 3, 2, 135, 410, -33.4498, -70.5562, 'casa-5.webp', '', 'Casa esquina con antejardín, piso de madera y calefacción central. Cerca del Parque Intercomunal.' ),
		array( 'Casa familiar en Ñuñoa oriente', 'casa', 'Ñuñoa', 10200, 5, 3, 210, 450, -33.4539, -70.5803, 'casa-6.webp', '', 'Casa de dos pisos con cinco dormitorios, logia y patio con terraza techada. Ideal para familia grande.' ),
	);
	foreach ( $disp as $i => $p ) {
		list( $titulo, $tipo, $comuna, $uf, $dorm, $banos, $m2, $terreno, $lat, $lng, $f, $etq, $texto ) = $p;
		$id = wp_insert_post( array( 'post_type' => 'propiedad', 'post_status' => 'publish', 'post_title' => $titulo, 'post_content' => '<!-- wp:paragraph --><p>' . esc_html( $texto ) . '</p><!-- /wp:paragraph -->', 'menu_order' => $i ) );
		$portada = $foto( $f );
		if ( $portada ) {
			set_post_thumbnail( $id, $portada );
		}
		$meta = array( 'estado' => 3 === $i ? 'reservada' : 'disponible', 'tipo' => $tipo, 'comuna' => $comuna, 'precio_uf' => $uf, 'dormitorios' => $dorm, 'banos' => $banos, 'm2' => $m2, 'm2_terreno' => $terreno, 'lat' => $lat, 'lng' => $lng, 'etiqueta' => $etq, 'galeria' => implode( ',', array_filter( array( $int[ $i % 3 ], $int[ ( $i + 1 ) % 3 ] ) ) ) );
		foreach ( $meta as $k => $v ) {
			update_post_meta( $id, '_' . $k, $v );
		}
	}
	// Vendidas (sin fotos): dan respaldo en el mapa.
	$zonas = array( array( -33.4569, -70.5974, 'Ñuñoa' ), array( -33.4450, -70.5520, 'La Reina' ), array( -33.4620, -70.5850, 'Ñuñoa' ), array( -33.4380, -70.6000, 'Providencia' ) );
	for ( $k = 0; $k < 16; $k++ ) {
		$z  = $zonas[ $k % 4 ];
		$id = wp_insert_post( array( 'post_type' => 'propiedad', 'post_status' => 'publish', 'post_title' => 'Casa vendida en ' . $z[2], 'post_content' => '' ) );
		$meta = array( 'estado' => 'vendida', 'tipo' => $k % 5 ? 'casa' : 'departamento', 'comuna' => $z[2], 'precio_uf' => 6500 + ( $k * 433 ) % 5000, 'dormitorios' => 3 + $k % 2, 'banos' => 2, 'm2' => 100 + ( $k * 17 ) % 90, 'lat' => $z[0] + ( ( $k * 37 ) % 100 - 50 ) / 4000, 'lng' => $z[1] + ( ( $k * 61 ) % 100 - 50 ) / 3200, 'dias_venta' => 15 + ( $k * 13 ) % 50 );
		foreach ( $meta as $mk => $v ) {
			update_post_meta( $id, '_' . $mk, $v );
		}
	}
}
