<?php
/**
 * Plugin Name: Pragui · Vitrina de productos
 * Description: Bloque premium para tiendas: cada producto destacado a pantalla completa, con modelo 3D (si lo tiene), cambio de color que tiñe el fondo y compra directa.
 * Version: 0.1.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * License: GPLv2 or later
 * Text Domain: pragui-vitrina
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'init',
	function () {
		register_block_type( __DIR__ );
	}
);

/* Los modelos 3D se suben como archivos .glb a la biblioteca de medios. */
add_filter(
	'upload_mimes',
	function ( $tipos ) {
		$tipos['glb'] = 'model/gltf-binary';
		return $tipos;
	}
);
add_filter(
	'wp_check_filetype_and_ext',
	function ( $datos, $archivo, $nombre ) {
		if ( '.glb' === strtolower( substr( $nombre, -4 ) ) ) {
			$datos['ext']  = 'glb';
			$datos['type'] = 'model/gltf-binary';
		}
		return $datos;
	},
	10,
	3
);

/**
 * Datos de la vitrina guardados en cada producto:
 *  _pragui_glb      URL del modelo 3D (.glb). Opcional.
 *  _pragui_colores  Una línea por color: Color | fondo | texto | variante 3D | muestra
 *                   Ej.: Azul | #cfe7f2 | #10283a | midnight | #1479b8
 */
function pragui_vitrina_colores( $producto_id ) {
	$lineas = preg_split( '/\r\n|\r|\n/', (string) get_post_meta( $producto_id, '_pragui_colores', true ) );
	$fuera  = array();
	foreach ( $lineas as $l ) {
		$p = array_map( 'trim', explode( '|', $l ) );
		if ( '' === $p[0] ) {
			continue;
		}
		$fuera[ $p[0] ] = array(
			'fondo'    => sanitize_hex_color( $p[1] ?? '' ) ?: '#eeeae4',
			'texto'    => sanitize_hex_color( $p[2] ?? '' ) ?: '#16161a',
			'variante' => sanitize_text_field( $p[3] ?? '' ),
			'muestra'  => sanitize_hex_color( $p[4] ?? '' ) ?: ( sanitize_hex_color( $p[1] ?? '' ) ?: '#cccccc' ),
		);
	}
	return $fuera;
}

add_action(
	'add_meta_boxes_product',
	function () {
		add_meta_box( 'pragui-vitrina', 'Vitrina (portada a pantalla completa)', 'pragui_vitrina_caja', 'product', 'normal', 'default' );
	}
);

function pragui_vitrina_caja( $post ) {
	wp_nonce_field( 'pragui_vitrina', 'pragui_vitrina_nonce' );
	$glb     = get_post_meta( $post->ID, '_pragui_glb', true );
	$colores = get_post_meta( $post->ID, '_pragui_colores', true );
	?>
	<p><label for="pragui-glb"><strong>Modelo 3D (.glb)</strong></label><br>
	<input type="text" id="pragui-glb" name="pragui_glb" value="<?php echo esc_attr( $glb ); ?>" class="widefat" placeholder="https://…/producto.glb">
	<span class="description">Sube el archivo .glb en Medios y pega aquí su dirección (o su número de ID). Si queda vacío, la vitrina usa las fotos del producto.</span></p>
	<p><label for="pragui-colores"><strong>Colores de la vitrina</strong></label><br>
	<textarea id="pragui-colores" name="pragui_colores" rows="4" class="widefat" placeholder="Azul | #cfe7f2 | #10283a | midnight | #1479b8"><?php echo esc_textarea( $colores ); ?></textarea>
	<span class="description">Una línea por color, con el mismo nombre que usa el producto: Color | color de fondo | color del texto | variante del modelo 3D (si tiene) | color de la muestra.</span></p>
	<?php
}

add_action(
	'save_post_product',
	function ( $post_id ) {
		if ( ! isset( $_POST['pragui_vitrina_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['pragui_vitrina_nonce'] ), 'pragui_vitrina' ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$glb = trim( sanitize_text_field( wp_unslash( $_POST['pragui_glb'] ?? '' ) ) );
		update_post_meta( $post_id, '_pragui_glb', ctype_digit( $glb ) ? $glb : esc_url_raw( $glb ) );
		update_post_meta( $post_id, '_pragui_colores', sanitize_textarea_field( wp_unslash( $_POST['pragui_colores'] ?? '' ) ) );
	}
);

/** Dirección del modelo 3D: se guarda como ID de la biblioteca de medios o como URL. */
function pragui_vitrina_glb( $producto_id ) {
	$v = trim( (string) get_post_meta( $producto_id, '_pragui_glb', true ) );
	if ( ctype_digit( $v ) ) {
		return (string) wp_get_attachment_url( (int) $v );
	}
	return esc_url_raw( $v );
}

/** Todo lo que la vitrina necesita de un producto, listo para el navegador. */
function pragui_vitrina_datos_producto( WC_Product $p ) {
	$colores_cfg = pragui_vitrina_colores( $p->get_id() );
	$atributos   = $p->get_attributes();
	$clave_color = '';
	$clave_talla = '';
	foreach ( $atributos as $clave => $a ) {
		$n = strtolower( $a->get_name() );
		if ( false !== strpos( $n, 'color' ) ) {
			$clave_color = $clave;
		} elseif ( false !== strpos( $n, 'talla' ) || false !== strpos( $n, 'número' ) || false !== strpos( $n, 'numero' ) ) {
			$clave_talla = $clave;
		}
	}
	$opciones = function ( $clave ) use ( $atributos ) {
		return $clave ? array_values( $atributos[ $clave ]->get_options() ) : array();
	};
	$nombres_color = $opciones( $clave_color );
	$tallas        = $opciones( $clave_talla );

	$variantes = array();
	$foto_color = array();
	if ( $p->is_type( 'variable' ) ) {
		foreach ( $p->get_children() as $vid ) {
			$v = wc_get_product( $vid );
			if ( ! $v || ! $v->is_purchasable() ) {
				continue;
			}
			$at = $v->get_attributes();
			$c  = $clave_color ? ( $at[ $clave_color ] ?? '' ) : '';
			$t  = $clave_talla ? ( $at[ $clave_talla ] ?? '' ) : '';
			$variantes[ $c . '|' . $t ] = array( 'id' => $vid, 'hay' => $v->is_in_stock() );
			if ( $c && empty( $foto_color[ $c ] ) && $v->get_image_id() ) {
				$foto_color[ $c ] = wp_get_attachment_image_url( $v->get_image_id(), 'large' );
			}
		}
	}

	$colores = array();
	foreach ( ( $nombres_color ? $nombres_color : array( '' ) ) as $nombre ) {
		$cfg       = $colores_cfg[ $nombre ] ?? ( $colores_cfg ? reset( $colores_cfg ) : array( 'fondo' => '#eeeae4', 'texto' => '#16161a', 'variante' => '', 'muestra' => '#cccccc' ) );
		$colores[] = array(
			'nombre'   => $nombre,
			'fondo'    => $cfg['fondo'],
			'texto'    => $cfg['texto'],
			'variante' => $cfg['variante'],
			'muestra'  => $cfg['muestra'],
			'foto'     => $foto_color[ $nombre ] ?? wp_get_attachment_image_url( $p->get_image_id(), 'large' ),
		);
	}

	$cats = wc_get_product_category_list( $p->get_id(), ', ' );
	return array(
		'id'          => $p->get_id(),
		'nombre'      => $p->get_name(),
		'precio'      => $p->get_price_html(),
		'resumen'     => wp_strip_all_tags( $p->get_short_description() ),
		'enlace'      => get_permalink( $p->get_id() ),
		'categoria'   => wp_strip_all_tags( $cats ),
		'glb'         => pragui_vitrina_glb( $p->get_id() ),
		'colores'     => $colores,
		'tallas'      => $tallas,
		'variantes'   => $variantes,
		'simple'      => ! $p->is_type( 'variable' ),
		'hay'         => $p->is_in_stock(),
	);
}
