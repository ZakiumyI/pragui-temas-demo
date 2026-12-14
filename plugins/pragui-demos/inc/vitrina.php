<?php
/**
 * Demo "Trazo": tienda premium de zapatillas y accesorios con vitrina a pantalla completa y modelos 3D.
 *
 * Modelos 3D de demostración (Khronos glTF Sample Assets):
 *  - Zapatilla: "Materials Variants Shoe", Shopify, CC BY 4.0.
 *  - Botella y parlante: "Water Bottle" y "BoomBox", Microsoft, CC0.
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_vitrina_datos() {
	return array(
		array(
			'nombre'  => 'Zapatilla Trazo Runner',
			'cat'     => 'Zapatillas',
			'precio'  => 54990,
			'resumen' => 'Malla transpirable, suela de espuma liviana y plantilla acolchada. Para caminar la ciudad todo el día.',
			'glb'     => 'zapatilla-runner.glb',
			'tallas'  => array( '37', '38', '39', '40', '41', '42', '43', '44' ),
			'colores' => array(
				'Azul'  => array( '#cfe6f1', '#0e2a3c', 'midnight', '#1f86c4' ),
				'Negro' => array( '#17171a', '#f4f1ec', 'street', '#0b0b0c' ),
				'Rosa'  => array( '#f3dcd7', '#4a1f24', 'beach', '#d7a3a1' ),
			),
		),
		array(
			'nombre'  => 'Botella Térmica Trazo',
			'cat'     => 'Accesorios',
			'precio'  => 17990,
			'resumen' => 'Acero inoxidable de doble pared: 12 horas fría y 6 caliente. 750 ml, con funda antideslizante.',
			'glb'     => 'botella-termica.glb',
			'tallas'  => array( 'Única' ),
			'colores' => array( 'Dorado' => array( '#1f3b2e', '#f3ead2', '', '#c9a227' ) ),
		),
		array(
			'nombre'  => 'Parlante Retro',
			'cat'     => 'Accesorios',
			'precio'  => 39990,
			'resumen' => 'Bluetooth, radio FM y 10 horas de batería, con el diseño de los noventa.',
			'glb'     => 'parlante-retro.glb',
			'tallas'  => array( 'Única' ),
			'colores' => array( 'Negro' => array( '#f2c14e', '#1b1a17', '', '#1b1a17' ) ),
		),
	);
}

function pragui_demo_vitrina() {
	if ( ! class_exists( 'WooCommerce' ) || ! function_exists( 'pragui_vitrina_colores' ) ) {
		return new WP_Error( 'faltan_plugins', 'Faltan WooCommerce o Pragui · Vitrina.' );
	}
	set_time_limit( 0 );
	pragui_demo_tienda_ajustes();

	foreach ( array( 'Zapatillas', 'Accesorios' ) as $i => $nombre ) {
		$t = term_exists( $nombre, 'product_cat' );
		if ( ! $t ) {
			$t = wp_insert_term( $nombre, 'product_cat' );
		}
		update_term_meta( (int) $t['term_id'], 'order', $i );
	}
	$sin_cat = get_term_by( 'slug', 'uncategorized', 'product_cat' );
	if ( $sin_cat ) {
		wp_delete_term( $sin_cat->term_id, 'product_cat' );
	}

	foreach ( pragui_demo_vitrina_datos() as $orden => $def ) {
		pragui_demo_vitrina_producto( $def, $orden );
	}

	// Páginas: primero las de WooCommerce (para que los enlaces salgan con su dirección final).
	wp_update_post( array( 'ID' => wc_get_page_id( 'shop' ), 'post_title' => 'Tienda', 'post_name' => 'tienda' ) );
	wp_update_post( array( 'ID' => wc_get_page_id( 'cart' ), 'post_title' => 'Carrito', 'post_name' => 'carrito' ) );
	wp_update_post( array( 'ID' => wc_get_page_id( 'checkout' ), 'post_title' => 'Finalizar pedido', 'post_name' => 'finalizar-pedido' ) );
	wp_update_post( array( 'ID' => wc_get_page_id( 'myaccount' ), 'post_title' => 'Mi cuenta', 'post_name' => 'mi-cuenta' ) );
	update_option( 'permalink_structure', '/%postname%/' );
	update_option( 'woocommerce_permalinks', array( 'product_base' => 'producto', 'category_base' => 'categoria', 'tag_base' => 'etiqueta', 'attribute_base' => '', 'use_verbose_page_rules' => false ) );
	flush_rewrite_rules();

	$creditos = '<!-- wp:group {"align":"full","className":"creditos-3d","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull creditos-3d"><!-- wp:paragraph {"fontSize":"small","textColor":"apagado"} -->
<p class="has-apagado-color has-text-color has-small-font-size">Tienda de demostración. Modelos 3D: zapatilla “Materials Variants Shoe” de Shopify (CC BY 4.0); botella y parlante de Microsoft (CC0), desde Khronos glTF Sample Assets.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->';

	$inicio = pragui_demo_pagina(
		'inicio',
		'Inicio',
		'<!-- wp:pragui/vitrina {"align":"full"} /-->' . "\n\n" . pragui_demo_patrones( array( 'tienda-como-comprar' ) ) . $creditos
	);
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );
	foreach ( array( 'sample-page', 'pagina-ejemplo', 'refund_returns' ) as $s ) {
		$p = get_page_by_path( $s );
		if ( $p ) {
			wp_delete_post( $p->ID, true );
		}
	}
	$hola = get_posts( array( 'name' => 'hello-world', 'post_type' => 'post', 'numberposts' => 1 ) );
	if ( $hola ) {
		wp_delete_post( $hola[0]->ID, true );
	}

	$zap = get_term_by( 'name', 'Zapatillas', 'product_cat' );
	$acc = get_term_by( 'name', 'Accesorios', 'product_cat' );
	$menu = pragui_demo_menu(
		'Menú Trazo',
		array(
			'Tienda'       => wc_get_page_permalink( 'shop' ),
			'Zapatillas'   => get_term_link( $zap ),
			'Accesorios'   => get_term_link( $acc ),
			'Cómo comprar' => home_url( '/#como-comprar' ),
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} -->
<div class="wp-block-group"><!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /-->

<!-- wp:woocommerce/mini-cart {"hasHiddenPrice":true} /--></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);

	update_option( 'blogname', 'Trazo' );
	update_option( 'blogdescription', 'Zapatillas y accesorios para la ciudad' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_estilo_defecto', 'minimal' );
	flush_rewrite_rules();
	return $inicio;
}

function pragui_demo_vitrina_producto( $def, $orden ) {
	$slug = sanitize_title( $def['nombre'] );
	$prev = get_page_by_path( $slug, OBJECT, 'product' );
	if ( $prev ) {
		return $prev->ID;
	}
	$glb_id = pragui_demo_foto( 'trazo/' . $def['glb'], $def['nombre'] . ' 3D', 'modelos' );
	$fotos  = array();
	foreach ( array_keys( $def['colores'] ) as $color ) {
		$fotos[ $color ] = pragui_demo_foto( 'trazo/' . $slug . '--' . sanitize_title( $color ) . '.webp', $def['nombre'] . ' ' . strtolower( $color ) );
	}
	$fotos   = array_filter( $fotos );
	$colores = array_keys( $def['colores'] );

	$p = new WC_Product_Variable();
	$p->set_name( $def['nombre'] );
	$p->set_slug( $slug );
	$p->set_status( 'publish' );
	$p->set_menu_order( $orden );
	$p->set_short_description( $def['resumen'] );
	$p->set_description( $def['resumen'] . "\n\nGira el producto en 3D en la portada de la tienda, o míralo en tu espacio desde el celular." );
	$p->set_category_ids( array( (int) get_term_by( 'name', $def['cat'], 'product_cat' )->term_id ) );
	$p->set_featured( true );
	$p->set_image_id( reset( $fotos ) );
	$p->set_gallery_image_ids( array_values( array_slice( $fotos, 1 ) ) );
	$a_color = new WC_Product_Attribute();
	$a_color->set_name( 'Color' );
	$a_color->set_options( $colores );
	$a_color->set_visible( true );
	$a_color->set_variation( true );
	$a_talla = new WC_Product_Attribute();
	$a_talla->set_name( 'Talla' );
	$a_talla->set_options( $def['tallas'] );
	$a_talla->set_visible( true );
	$a_talla->set_variation( true );
	$a_talla->set_position( 1 );
	$p->set_attributes( array( $a_color, $a_talla ) );
	$p->set_default_attributes( array( 'color' => $colores[0] ) );
	$id = $p->save();

	foreach ( $colores as $color ) {
		foreach ( $def['tallas'] as $talla ) {
			$v = new WC_Product_Variation();
			$v->set_parent_id( $id );
			$v->set_attributes( array( 'color' => $color, 'talla' => $talla ) );
			$v->set_regular_price( (string) $def['precio'] );
			$v->set_manage_stock( true );
			$v->set_stock_quantity( 1 === count( $def['tallas'] ) ? 12 : pragui_demo_stock( $slug . $color . $talla ) );
			if ( isset( $fotos[ $color ] ) ) {
				$v->set_image_id( $fotos[ $color ] );
			}
			$v->save();
		}
	}
	WC_Product_Variable::sync( $id );

	$lineas = array();
	foreach ( $def['colores'] as $color => $c ) {
		$lineas[] = implode( ' | ', array( $color, $c[0], $c[1], $c[2], $c[3] ) );
	}
	update_post_meta( $id, '_pragui_colores', implode( "\n", $lineas ) );
	// Se guarda el ID del archivo (no la dirección), así sigue funcionando si el sitio cambia de dominio.
	update_post_meta( $id, '_pragui_glb', $glb_id ? (string) $glb_id : '' );
	wc_delete_product_transients( $id );
	return $id;
}
