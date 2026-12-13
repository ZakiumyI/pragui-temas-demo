<?php
/**
 * Demo "Tienda por WhatsApp": Nébula Ropa.
 * Marca y datos inventados. Productos con talla y color, foto por color y stock por variante.
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_tienda_datos() {
	$basicos = array( 'Negro', 'Azul marino', 'Terracota', 'Verde oliva' );
	return array(
		'categorias' => array( 'Poleras', 'Polerones y chaquetas', 'Pantalones y faldas', 'Vestidos y camisas', 'Accesorios' ),
		'productos'  => array(
			array( 'Polera Oversize Constelaciones', 0, 14990, array( 'Terracota', 'Crudo', 'Negro', 'Azul marino', 'Verde oliva' ), array( 'S', 'M', 'L', 'XL' ), 'Corte holgado con constelaciones serigrafiadas a mano. Algodón peinado de 200 g.', true ),
			array( 'Polera Manga Larga Rib', 0, 12990, array( 'Azul marino', 'Crudo', 'Negro', 'Terracota', 'Verde oliva' ), array( 'S', 'M', 'L' ), 'Tejido acanalado que se ajusta al cuerpo. Ideal para capas.', false ),
			array( 'Polerón Canguro', 1, 24990, array( 'Verde oliva', 'Avena', 'Negro', 'Azul marino', 'Terracota' ), array( 'S', 'M', 'L', 'XL' ), 'Felpa perchada por dentro, bolsillo canguro y capucha con cordón.', true, 20 ),
			array( 'Chaqueta Cortaviento', 1, 34990, array_merge( array( 'Arena' ), $basicos ), array( 'M', 'L' ), 'Liviana, repele el agua y se guarda en su propio bolsillo.', false ),
			array( 'Jeans Mom Fit', 2, 27990, array( 'Denim claro', 'Negro', 'Denim oscuro', 'Terracota', 'Verde oliva' ), array( '36', '38', '40', '42' ), 'Tiro alto, pierna recta y mezclilla 100% algodón.', true ),
			array( 'Pantalón Cargo', 2, 25990, array( 'Verde oliva', 'Negro', 'Azul marino', 'Terracota' ), array( 'S', 'M', 'L' ), 'Gabardina resistente con bolsillos laterales.', false ),
			array( 'Falda Plisada Midi', 2, 19990, array( 'Terracota', 'Camel', 'Negro', 'Azul marino', 'Verde oliva' ), array( 'S', 'M', 'L' ), 'Plisado permanente con pretina elasticada.', false ),
			array( 'Vestido de Lino', 3, 32990, array( 'Negro', 'Natural', 'Azul marino', 'Terracota', 'Verde oliva' ), array( 'S', 'M', 'L' ), 'Lino lavado, fresco, con bolsillos y aberturas laterales.', true ),
			array( 'Camisa de Lino', 3, 22990, array( 'Crudo', 'Azul marino', 'Negro', 'Terracota', 'Verde oliva' ), array( 'S', 'M', 'L', 'XL' ), 'Corte relajado con bolsillo al pecho.', false ),
			array( 'Gorro de Lana', 4, 8990, array( 'Verde oliva', 'Avena', 'Negro', 'Azul marino', 'Terracota' ), array( 'Única' ), 'Lana merino tejida en Chiloé. Abriga sin picar.', false ),
			array( 'Tote Bag Nébula', 4, 7990, array_merge( array( 'Crudo' ), $basicos ), array( 'Única' ), 'Lona gruesa con la Vía Láctea y sus constelaciones estampadas.', false ),
		),
		'resenas'    => array(
			array( 0, 'Camila', 5, 'Súper buena calidad, ya me compré dos colores.' ),
			array( 0, 'Javier', 4, 'Buena tela. La M me quedó grande, pero es oversize.' ),
			array( 0, 'Fernanda', 5, 'El estampado es precioso y no se ha borrado con los lavados.' ),
			array( 2, 'Matías', 5, 'Calientito y no se apelotona.' ),
			array( 2, 'Valentina', 4, 'Me encanta el verde oliva. Llegó rápido.' ),
			array( 4, 'Daniela', 5, 'Por fin un jeans de tiro alto que me queda bien.' ),
			array( 7, 'Josefa', 5, 'Fresquito y con bolsillos, ¿qué más se puede pedir?' ),
			array( 9, 'Tomás', 4, 'Abriga harto, el terracota es más intenso que en la foto.' ),
		),
	);
}

/** Stock fijo por variante (siempre igual en cada demo); alrededor de 1 de cada 7 queda agotada. */
function pragui_demo_stock( $clave ) {
	return abs( crc32( $clave ) ) % 7;
}

function pragui_demo_tienda() {
	if ( ! class_exists( 'WooCommerce' ) ) {
		return new WP_Error( 'sin_woo', 'Falta activar WooCommerce.' );
	}
	set_time_limit( 0 );

	pragui_demo_tienda_ajustes();
	$datos = pragui_demo_tienda_datos();

	// Categorías.
	$cat_ids = array();
	foreach ( $datos['categorias'] as $i => $nombre ) {
		$term = term_exists( $nombre, 'product_cat' );
		if ( ! $term ) {
			$term = wp_insert_term( $nombre, 'product_cat' );
		}
		$cat_ids[ $i ] = (int) $term['term_id'];
		update_term_meta( $cat_ids[ $i ], 'order', $i );
	}
	$sin_cat = get_term_by( 'slug', 'uncategorized', 'product_cat' );
	if ( $sin_cat ) {
		wp_delete_term( $sin_cat->term_id, 'product_cat' );
	}

	// Productos.
	$ids = array();
	foreach ( $datos['productos'] as $n => $def ) {
		$ids[ $n ] = pragui_demo_producto( $def, $cat_ids[ $def[1] ] );
	}

	// Foto de cada categoría: la del último producto de esa categoría (así no repite los destacados del inicio).
	foreach ( $datos['productos'] as $n => $def ) {
		update_term_meta( $cat_ids[ $def[1] ], 'thumbnail_id', get_post_thumbnail_id( $ids[ $n ] ) );
	}

	// Reseñas (solo si el producto aún no tiene).
	foreach ( $datos['resenas'] as $r ) {
		$pid = $ids[ $r[0] ];
		$ya  = get_comments( array( 'post_id' => $pid, 'author_email' => sanitize_title( $r[1] ) . '@ejemplo.cl', 'count' => true ) );
		if ( $ya ) {
			continue;
		}
		$cid = wp_insert_comment(
			array(
				'comment_post_ID'      => $pid,
				'comment_author'       => $r[1],
				'comment_author_email' => sanitize_title( $r[1] ) . '@ejemplo.cl',
				'comment_content'      => $r[3],
				'comment_type'         => 'review',
				'comment_approved'     => 1,
			)
		);
		update_comment_meta( $cid, 'rating', $r[2] );
		update_comment_meta( $cid, 'verified', 1 );
	}
	foreach ( $ids as $pid ) {
		WC_Comments::clear_transients( $pid );
	}

	// Páginas. Primero se renombran las de WooCommerce, para que los enlaces del inicio apunten a la dirección final.
	wp_update_post( array( 'ID' => wc_get_page_id( 'shop' ), 'post_title' => 'Tienda', 'post_name' => 'tienda' ) );
	wp_update_post( array( 'ID' => wc_get_page_id( 'cart' ), 'post_title' => 'Carrito', 'post_name' => 'carrito' ) );
	wp_update_post( array( 'ID' => wc_get_page_id( 'checkout' ), 'post_title' => 'Finalizar pedido', 'post_name' => 'finalizar-pedido' ) );
	wp_update_post( array( 'ID' => wc_get_page_id( 'myaccount' ), 'post_title' => 'Mi cuenta', 'post_name' => 'mi-cuenta' ) );
	update_option( 'permalink_structure', '/%postname%/' );
	update_option( 'woocommerce_permalinks', array( 'product_base' => 'producto', 'category_base' => 'categoria', 'tag_base' => 'etiqueta', 'attribute_base' => '', 'use_verbose_page_rules' => false ) );
	flush_rewrite_rules();
	$inicio = pragui_demo_pagina(
		'inicio',
		'Inicio',
		pragui_demo_patrones( array( 'tienda-portada' ) ) . pragui_seccion_categorias() . "\n\n" . pragui_demo_patrones( array( 'tienda-destacados', 'tienda-como-comprar' ) )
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

	// Encabezado con menú propio y carrito.
	$menu = pragui_demo_menu(
		'Menú tienda',
		array(
			'Tienda'       => wc_get_page_permalink( 'shop' ),
			'Poleras'      => get_term_link( $cat_ids[0] ),
			'Polerones'    => get_term_link( $cat_ids[1] ),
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

	update_option( 'blogname', 'Nébula Ropa' );
	update_option( 'blogdescription', 'Ropa simple, hecha para durar' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_estilo_defecto', 'minimal' );
	flush_rewrite_rules();
	return $inicio;
}

/** Un producto con variantes de color y talla. Si ya existe, no lo toca. */
function pragui_demo_producto( $def, $cat_id ) {
	list( $nombre, , $precio, $colores, $tallas, $descripcion, $destacado ) = $def;
	$descuento = isset( $def[7] ) ? $def[7] : 0;
	$slug      = sanitize_title( $nombre );
	$existente = get_page_by_path( $slug, OBJECT, 'product' );
	if ( $existente ) {
		return $existente->ID;
	}

	$fotos = array();
	foreach ( $colores as $color ) {
		$fotos[ $color ] = pragui_demo_foto( 'nebula/' . $slug . '--' . sanitize_title( $color ) . '.webp', $nombre . ' ' . strtolower( $color ) );
	}
	$fotos       = array_filter( $fotos );
	$foto_portada = reset( $fotos );

	$p = new WC_Product_Variable();
	$p->set_name( $nombre );
	$p->set_slug( $slug );
	$p->set_status( 'publish' );
	$p->set_short_description( $descripcion );
	$p->set_description( $descripcion . "\n\nHecho en Santiago en talleres pequeños. Lavar en frío y secar a la sombra." );
	$p->set_category_ids( array( $cat_id ) );
	$p->set_featured( $destacado );
	$p->set_image_id( $foto_portada );
	$p->set_gallery_image_ids( array_values( array_slice( $fotos, 1 ) ) );

	$attr_color = new WC_Product_Attribute();
	$attr_color->set_name( 'Color' );
	$attr_color->set_options( $colores );
	$attr_color->set_visible( true );
	$attr_color->set_variation( true );
	$attr_color->set_position( 0 );
	$attr_talla = new WC_Product_Attribute();
	$attr_talla->set_name( 'Talla' );
	$attr_talla->set_options( $tallas );
	$attr_talla->set_visible( true );
	$attr_talla->set_variation( true );
	$attr_talla->set_position( 1 );
	$p->set_attributes( array( $attr_color, $attr_talla ) );
	$p->set_default_attributes( array( 'color' => $colores[0] ) );
	$id = $p->save();

	foreach ( $colores as $color ) {
		foreach ( $tallas as $talla ) {
			$v = new WC_Product_Variation();
			$v->set_parent_id( $id );
			$v->set_attributes( array( 'color' => $color, 'talla' => $talla ) );
			$v->set_regular_price( (string) $precio );
			if ( $descuento ) {
				$v->set_sale_price( (string) ( round( $precio * ( 100 - $descuento ) / 100 / 10 ) * 10 ) );
			}
			$v->set_manage_stock( true );
			$v->set_stock_quantity( pragui_demo_stock( $slug . $color . $talla ) );
			if ( isset( $fotos[ $color ] ) ) {
				$v->set_image_id( $fotos[ $color ] );
			}
			$v->save();
		}
	}
	WC_Product_Variable::sync( $id );
	wc_delete_product_transients( $id );
	return $id;
}

/** Moneda, pagos, despacho y checkout para una tienda chilena que coordina por WhatsApp. */
function pragui_demo_tienda_ajustes() {
	$opciones = array(
		'woocommerce_default_country'           => 'CL:CL-RM',
		'woocommerce_currency'                  => 'CLP',
		'woocommerce_currency_pos'              => 'left',
		'woocommerce_price_thousand_sep'        => '.',
		'woocommerce_price_decimal_sep'         => ',',
		'woocommerce_price_num_decimals'        => 0,
		'woocommerce_calc_taxes'                => 'no',
		'woocommerce_enable_reviews'            => 'yes',
		'woocommerce_review_rating_verification_label' => 'no',
		'woocommerce_coming_soon'               => 'no',
		'woocommerce_store_pages_only'          => 'no',
		'woocommerce_allow_tracking'            => 'no',
		'woocommerce_show_marketplace_suggestions' => 'no',
		'woocommerce_task_list_hidden'          => 'yes',
		'woocommerce_task_list_complete'        => 'yes',
		'woocommerce_onboarding_profile'        => array( 'skipped' => true, 'completed' => true ),
		'woocommerce_checkout_company_field'    => 'hidden',
		'woocommerce_checkout_address_2_field'  => 'hidden',
		'woocommerce_checkout_phone_field'      => 'required',
		'woocommerce_enable_guest_checkout'     => 'yes',
		'woocommerce_enable_checkout_login_reminder' => 'no',
		'woocommerce_hold_stock_minutes'        => '60',
		'woocommerce_weight_unit'               => 'kg',
		'woocommerce_dimension_unit'            => 'cm',
	);
	foreach ( $opciones as $k => $v ) {
		update_option( $k, $v );
	}

	// Pago: transferencia (se confirma por WhatsApp). El pedido queda "En espera" y el stock reservado.
	update_option(
		'woocommerce_bacs_settings',
		array(
			'enabled'         => 'yes',
			'title'           => 'Transferencia bancaria',
			'description'     => 'Te enviamos los datos de transferencia y confirmamos tu pedido por WhatsApp.',
			'instructions'    => 'Transfiere el total indicando tu número de pedido. Apenas veamos el pago, preparamos tu despacho.',
			'account_details' => '',
		)
	);
	update_option(
		'woocommerce_bacs_accounts',
		array(
			array(
				'account_name'   => 'Nébula Ropa SpA',
				'account_number' => '00-000-00000-00',
				'bank_name'      => 'Banco de ejemplo',
				'sort_code'      => '',
				'iban'           => '',
				'bic'            => '',
			),
		)
	);
	foreach ( array( 'cod', 'cheque' ) as $g ) {
		update_option( "woocommerce_{$g}_settings", array( 'enabled' => 'no' ) );
	}

	// Despacho: una zona para Chile con tarifa fija y envío gratis sobre $50.000.
	$zonas = WC_Shipping_Zones::get_zones();
	if ( ! array_filter( $zonas, function ( $z ) { return 'Chile' === $z['zone_name']; } ) ) { // phpcs:ignore
		$zona = new WC_Shipping_Zone();
		$zona->set_zone_name( 'Chile' );
		$zona->add_location( 'CL', 'country' );
		$zona->save();
		$i = $zona->add_shipping_method( 'flat_rate' );
		update_option( "woocommerce_flat_rate_{$i}_settings", array( 'title' => 'Despacho a domicilio', 'tax_status' => 'none', 'cost' => '3990' ) );
		$i = $zona->add_shipping_method( 'free_shipping' );
		update_option( "woocommerce_free_shipping_{$i}_settings", array( 'title' => 'Despacho gratis', 'requires' => 'min_amount', 'min_amount' => '50000', 'ignore_discounts' => 'no' ) );
	}

	// Retiro en tienda (el checkout de bloques lo muestra como opción "Retiro").
	update_option( 'woocommerce_pickup_location_settings', array( 'enabled' => 'yes', 'title' => 'Retiro en taller', 'tax_status' => 'none', 'cost' => '' ) );
	update_option(
		'pickup_location_pickup_locations',
		array(
			array(
				'name'    => 'Taller Nébula, Providencia',
				'address' => array( 'address_1' => 'Av. Ejemplo 123', 'city' => 'Providencia', 'state' => 'CL-RM', 'postcode' => '', 'country' => 'CL' ),
				'details' => 'Lunes a sábado de 11:00 a 19:00. Te avisamos por WhatsApp cuando esté listo.',
				'enabled' => true,
			),
		)
	);

	// WhatsApp de la demo.
	update_option( 'pragui_wa', array( 'numero' => '56935593285', 'consulta' => 1, 'chile' => 1 ) );
}
