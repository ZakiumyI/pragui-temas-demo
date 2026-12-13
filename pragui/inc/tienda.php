<?php
/**
 * Piezas de tienda (WooCommerce) que se arman con datos reales del sitio.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Bloques de las categorías de la tienda: foto (la miniatura de la categoría) y nombre.
 * Usa las primeras $max categorías con productos, en el orden del panel.
 */
function pragui_bloques_categorias( $max = 4 ) {
	if ( ! taxonomy_exists( 'product_cat' ) ) {
		return '';
	}
	$cats = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'parent'     => 0,
			'number'     => $max,
			'orderby'    => 'meta_value_num',
			'meta_key'   => 'order', // phpcs:ignore
		)
	);
	if ( is_wp_error( $cats ) || ! $cats ) {
		return '';
	}
	$o = '';
	foreach ( $cats as $cat ) {
		$foto = (int) get_term_meta( $cat->term_id, 'thumbnail_id', true );
		$src  = $foto ? wp_get_attachment_image_url( $foto, 'large' ) : '';
		$url  = get_term_link( $cat );
		$o   .= '<!-- wp:group {"className":"tarjeta-categoria","layout":{"type":"constrained"}} -->' . "\n";
		$o   .= '<div class="wp-block-group tarjeta-categoria">';
		if ( $src ) {
			$o .= '<!-- wp:image {"id":' . $foto . ',"sizeSlug":"large","linkDestination":"custom"} -->' . "\n";
			$o .= '<figure class="wp-block-image size-large"><a href="' . esc_url( $url ) . '"><img src="' . esc_url( $src ) . '" alt="' . esc_attr( $cat->name ) . '" class="wp-image-' . $foto . '"/></a></figure>' . "\n";
			$o .= '<!-- /wp:image -->' . "\n\n";
		}
		$o .= '<!-- wp:paragraph {"className":"nombre-categoria"} -->' . "\n";
		$o .= '<p class="nombre-categoria"><a href="' . esc_url( $url ) . '">' . esc_html( $cat->name ) . '</a></p>' . "\n";
		$o .= '<!-- /wp:paragraph --></div>' . "\n";
		$o .= '<!-- /wp:group -->' . "\n\n";
	}
	return $o;
}

/** Sección completa de categorías (la usa el patrón y la demo). */
function pragui_seccion_categorias() {
	$tarjetas = pragui_bloques_categorias();
	if ( ! $tarjetas ) {
		return '';
	}
	return '<!-- wp:group {"align":"full","className":"seccion tienda-categorias","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion tienda-categorias"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">Compra por categoría</h2>
<!-- /wp:heading -->

<!-- wp:group {"align":"wide","layout":{"type":"grid","columnCount":4,"minimumColumnWidth":"11rem"}} -->
<div class="wp-block-group alignwide">' . $tarjetas . '</div>
<!-- /wp:group --></div>
<!-- /wp:group -->';
}
