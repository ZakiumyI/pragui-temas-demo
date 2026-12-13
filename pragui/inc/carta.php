<?php
/**
 * Carta de ejemplo (Café Andén) y funciones que la convierten en bloques.
 *
 * Los patrones de carta leen de aquí para que las tres versiones (lista, tarjetas
 * y pizarra) muestren los mismos productos. Una vez insertada en una página,
 * la carta queda como bloques normales y el dueño la edita en el editor.
 */

defined( 'ABSPATH' ) || exit;

function pragui_carta_demo() {
	return array(
		'Cafés'          => array(
			array( 'Espresso', '$2.200', 'Doble, de grano tostado en Santiago.' ),
			array( 'Cortado', '$2.500', 'Espresso con un poco de leche vaporizada.' ),
			array( 'Capuchino', '$3.300', 'Con espuma de leche y canela si quieres.', 'carta-capuchino.jpg' ),
			array( 'Latte', '$3.500', 'También con leche de avena (+$500).', 'carta-latte.jpg' ),
			array( 'Café helado', '$3.900', 'Espresso, leche fría y hielo.' ),
		),
		'Para acompañar' => array(
			array( 'Croissant de mantequilla', '$2.400', 'Horneado cada mañana.', 'carta-croissant.jpg' ),
			array( 'Queque de naranja', '$2.200', 'Porción, hecho en casa.' ),
			array( 'Kuchen de frambuesa', '$3.200', 'Masa sablé y frambuesas del sur.' ),
			array( 'Alfajor de manjar', '$1.800', 'Bañado en chocolate semiamargo.' ),
		),
		'Salado'         => array(
			array( 'Tostada palta y huevo', '$4.900', 'Pan de masa madre, palta y huevo a la plancha.', 'carta-tostada.jpg' ),
			array( 'Croissant jamón queso', '$3.900', 'Caliente, para el camino.' ),
			array( 'Sándwich ave pimentón', '$5.200', 'En ciabatta, con mayonesa casera.' ),
		),
	);
}

/** Bloques de una línea de carta: nombre ..... precio, y la descripción debajo. */
function pragui_bloques_item( $item ) {
	list( $nombre, $precio, $desc ) = $item;
	$o  = '<!-- wp:group {"className":"item-carta","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between","verticalAlignment":"bottom"}} -->' . "\n";
	$o .= '<div class="wp-block-group item-carta"><!-- wp:paragraph {"className":"item-nombre"} -->' . "\n";
	$o .= '<p class="item-nombre">' . esc_html( $nombre ) . '</p>' . "\n" . '<!-- /wp:paragraph -->' . "\n\n";
	$o .= '<!-- wp:paragraph {"className":"item-precio"} -->' . "\n";
	$o .= '<p class="item-precio">' . esc_html( $precio ) . '</p>' . "\n" . '<!-- /wp:paragraph --></div>' . "\n";
	$o .= '<!-- /wp:group -->' . "\n\n";
	$o .= '<!-- wp:paragraph {"className":"item-desc"} -->' . "\n";
	$o .= '<p class="item-desc">' . esc_html( $desc ) . '</p>' . "\n" . '<!-- /wp:paragraph -->' . "\n\n";
	return $o;
}

/** Bloques de una categoría completa (título + líneas). */
function pragui_bloques_categoria( $titulo, $items ) {
	$o  = '<!-- wp:heading {"level":3,"className":"categoria-carta"} -->' . "\n";
	$o .= '<h3 class="wp-block-heading categoria-carta">' . esc_html( $titulo ) . '</h3>' . "\n" . '<!-- /wp:heading -->' . "\n\n";
	foreach ( $items as $item ) {
		$o .= pragui_bloques_item( $item );
	}
	return $o;
}

/** Tarjeta con foto para los productos destacados. */
function pragui_bloques_tarjeta( $item ) {
	list( $nombre, $precio, $desc, $foto ) = $item;
	$src = pragui_img( $foto );
	$o   = '<!-- wp:group {"className":"tarjeta-plato","layout":{"type":"flex","orientation":"vertical","flexWrap":"nowrap"}} -->' . "\n";
	$o  .= '<div class="wp-block-group tarjeta-plato"><!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->' . "\n";
	$o  .= '<figure class="wp-block-image size-large"><img src="' . $src . '" alt="' . esc_attr( $nombre ) . '"/></figure>' . "\n" . '<!-- /wp:image -->' . "\n\n";
	$o  .= '<!-- wp:heading {"level":3} -->' . "\n" . '<h3 class="wp-block-heading">' . esc_html( $nombre ) . '</h3>' . "\n" . '<!-- /wp:heading -->' . "\n\n";
	$o  .= '<!-- wp:paragraph {"className":"item-desc"} -->' . "\n" . '<p class="item-desc">' . esc_html( $desc ) . '</p>' . "\n" . '<!-- /wp:paragraph -->' . "\n\n";
	$o  .= '<!-- wp:paragraph {"className":"item-precio"} -->' . "\n" . '<p class="item-precio">' . esc_html( $precio ) . '</p>' . "\n" . '<!-- /wp:paragraph --></div>' . "\n";
	$o  .= '<!-- /wp:group -->' . "\n\n";
	return $o;
}

/** Productos con foto (los destacados). */
function pragui_carta_destacados() {
	$fuera = array();
	foreach ( pragui_carta_demo() as $items ) {
		foreach ( $items as $item ) {
			if ( ! empty( $item[3] ) ) {
				$fuera[] = $item;
			}
		}
	}
	return $fuera;
}
