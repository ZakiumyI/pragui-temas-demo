<?php
/**
 * Plugin Name: Pragui · Pedidos por WhatsApp
 * Description: El cliente arma su pedido en la tienda y lo envía por WhatsApp ya escrito. El pedido queda registrado y el stock reservado.
 * Version: 0.1.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * License: GPLv2 or later
 * Text Domain: pragui-whatsapp
 */

defined( 'ABSPATH' ) || exit;

const PRAGUI_WA_OPCION = 'pragui_wa';

/** Ajustes con valores por defecto. */
function pragui_wa_ajustes() {
	return wp_parse_args(
		get_option( PRAGUI_WA_OPCION, array() ),
		array(
			'numero'      => '',
			'consulta'    => 1,
			'chile'       => 1,
		)
	);
}

/** Deja solo dígitos y agrega 56 si escribieron un celular chileno de 9 dígitos. */
function pragui_wa_numero() {
	$n = preg_replace( '/\D+/', '', (string) pragui_wa_ajustes()['numero'] );
	if ( 9 === strlen( $n ) && '9' === $n[0] ) {
		$n = '56' . $n;
	}
	return $n;
}

function pragui_wa_enlace( $texto ) {
	$numero = pragui_wa_numero();
	return 'https://wa.me/' . $numero . '?text=' . rawurlencode( $texto );
}

/** Precio en texto plano (sin HTML), por ejemplo $14.990. */
function pragui_wa_precio( $monto, $pedido = null ) {
	$args = $pedido ? array( 'currency' => $pedido->get_currency() ) : array();
	return html_entity_decode( wp_strip_all_tags( wc_price( $monto, $args ) ), ENT_QUOTES, 'UTF-8' );
}

/* ------------------------------------------------------------------ */
/* Mensaje del pedido                                                  */
/* ------------------------------------------------------------------ */

function pragui_wa_mensaje_pedido( WC_Order $pedido ) {
	$l   = array();
	$l[] = sprintf( 'Hola, acabo de hacer el pedido N° %s en %s:', $pedido->get_order_number(), get_bloginfo( 'name' ) );
	$l[] = '';
	foreach ( $pedido->get_items() as $item ) {
		$detalle = array();
		foreach ( $item->get_formatted_meta_data( '_', true ) as $meta ) {
			$detalle[] = wp_strip_all_tags( $meta->display_key ) . ' ' . wp_strip_all_tags( $meta->display_value );
		}
		$l[] = sprintf(
			'• %d × %s%s: %s',
			$item->get_quantity(),
			$item->get_name(),
			$detalle && false === strpos( $item->get_name(), ' - ' ) ? ' (' . implode( ', ', $detalle ) . ')' : '',
			pragui_wa_precio( $pedido->get_line_total( $item, true ), $pedido )
		);
	}
	$l[] = '';
	if ( $pedido->get_shipping_method() ) {
		$envio = (float) $pedido->get_shipping_total() > 0 ? pragui_wa_precio( $pedido->get_shipping_total() + $pedido->get_shipping_tax(), $pedido ) : 'por coordinar';
		$l[]   = 'Entrega: ' . $pedido->get_shipping_method() . ' (' . $envio . ')';
	}
	$l[] = 'Total: ' . pragui_wa_precio( $pedido->get_total(), $pedido );
	$l[] = 'Pago: ' . $pedido->get_payment_method_title();
	$l[] = '';
	$l[] = 'Nombre: ' . $pedido->get_formatted_billing_full_name();
	if ( $pedido->has_shipping_address() && ! $pedido->has_shipping_method( 'local_pickup' ) && ! $pedido->has_shipping_method( 'pickup_location' ) ) {
		$dir = array_filter( array( $pedido->get_shipping_address_1(), $pedido->get_shipping_city() ) );
		$l[] = 'Dirección: ' . implode( ', ', $dir );
	}
	if ( $pedido->get_customer_note() ) {
		$l[] = 'Nota: ' . $pedido->get_customer_note();
	}
	return implode( "\n", $l );
}

/** Caja de la página "Pedido recibido". */
function pragui_wa_caja_gracias( $pedido_id ) {
	$pedido = wc_get_order( $pedido_id );
	if ( ! $pedido || ! pragui_wa_numero() ) {
		return '';
	}
	ob_start();
	?>
	<section class="pragui-wa-gracias">
		<h2>Último paso: envíanos tu pedido</h2>
		<p>Tu pedido N° <?php echo esc_html( $pedido->get_order_number() ); ?> quedó reservado. Envíalo por WhatsApp y coordinamos contigo el pago y la entrega.</p>
		<a class="pragui-wa-boton" href="<?php echo esc_attr( pragui_wa_enlace( pragui_wa_mensaje_pedido( $pedido ) ) ); // esc_url borraría los saltos de línea del mensaje. ?>" target="_blank" rel="noopener">
			<?php echo pragui_wa_icono(); // phpcs:ignore ?>
			Enviar mi pedido por WhatsApp
		</a>
	</section>
	<?php
	return ob_get_clean();
}

/*
 * En la página de pedido recibido la caja va arriba de todo.
 * Con el checkout de bloques se inserta antes del bloque de estado; con el clásico, en el hook de siempre.
 */
add_filter(
	'render_block_woocommerce/order-confirmation-status',
	function ( $html ) {
		$pedido = pragui_wa_pedido_actual();
		return $pedido ? pragui_wa_caja_gracias( $pedido->get_id() ) . $html : $html;
	}
);
add_action(
	'woocommerce_before_thankyou',
	function ( $pedido_id ) {
		if ( ! wp_is_block_theme() ) {
			echo pragui_wa_caja_gracias( $pedido_id ); // phpcs:ignore
		}
	}
);

/** Pedido de la página "Pedido recibido", validando la clave para que nadie vea pedidos ajenos. */
function pragui_wa_pedido_actual() {
	global $wp;
	$id    = isset( $wp->query_vars['order-received'] ) ? absint( $wp->query_vars['order-received'] ) : 0;
	$clave = isset( $_GET['key'] ) ? wc_clean( wp_unslash( $_GET['key'] ) ) : '';
	$p     = $id ? wc_get_order( $id ) : null;
	return ( $p && hash_equals( $p->get_order_key(), $clave ) ) ? $p : null;
}

/* ------------------------------------------------------------------ */
/* Botón "Preguntar por WhatsApp" en cada producto                     */
/* ------------------------------------------------------------------ */

function pragui_wa_boton_consulta() {
	global $product;
	if ( ! $product || ! pragui_wa_numero() || ! pragui_wa_ajustes()['consulta'] ) {
		return '';
	}
	$texto = sprintf( 'Hola, quiero consultar por: %s %s', $product->get_name(), get_permalink( $product->get_id() ) );
	return sprintf(
		'<a class="pragui-wa-consulta" href="%s" data-producto="%s" data-url="%s" target="_blank" rel="noopener">%s Preguntar por WhatsApp</a>',
		esc_url( pragui_wa_enlace( $texto ) ),
		esc_attr( $product->get_name() ),
		esc_url( get_permalink( $product->get_id() ) ),
		pragui_wa_icono()
	);
}

foreach ( array( 'woocommerce/add-to-cart-form', 'woocommerce/add-to-cart-with-options' ) as $bloque ) {
	add_filter(
		'render_block_' . $bloque,
		function ( $html ) {
			return $html . pragui_wa_boton_consulta();
		}
	);
}
add_action(
	'woocommerce_after_add_to_cart_form',
	function () {
		if ( ! wp_is_block_theme() ) {
			echo pragui_wa_boton_consulta(); // phpcs:ignore
		}
	}
);

/** El botón flotante del tema (número de ejemplo) pasa a usar el número configurado aquí. */
add_filter(
	'render_block_core/html',
	function ( $html ) {
		if ( false === strpos( $html, 'wa-flotante' ) || ! pragui_wa_numero() ) {
			return $html;
		}
		return preg_replace( '#https://wa\.me/\d+[^"]*#', esc_url( pragui_wa_enlace( 'Hola, vengo de su página web.' ) ), $html );
	}
);

/* ------------------------------------------------------------------ */
/* Estilos y script                                                    */
/* ------------------------------------------------------------------ */

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! function_exists( 'is_woocommerce' ) ) {
			return;
		}
		$url = plugin_dir_url( __FILE__ );
		wp_enqueue_style( 'pragui-whatsapp', $url . 'pragui-whatsapp.css', array(), '0.1.0' );
		if ( is_product() ) {
			wp_enqueue_script( 'pragui-whatsapp', $url . 'pragui-whatsapp.js', array(), '0.1.0', true );
		}
	}
);

function pragui_wa_icono() {
	return '<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.03c-.24.68-1.42 1.31-1.96 1.36-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82s.7-2 .95-2.27c.25-.27.54-.34.72-.34l.52.01c.17.01.39-.06.61.47.23.54.77 1.88.84 2.01.07.14.11.3.02.48-.09.18-.14.29-.27.45-.14.16-.29.35-.41.47-.14.14-.28.28-.12.56.16.27.7 1.16 1.51 1.88 1.04.93 1.91 1.21 2.18 1.35.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.58.75 1.85.88.27.14.45.2.52.32.07.11.07.66-.17 1.34Z"/></svg>';
}

/* ------------------------------------------------------------------ */
/* Checkout más corto para Chile                                       */
/* ------------------------------------------------------------------ */

add_filter(
	'woocommerce_get_country_locale',
	function ( $locale ) {
		if ( ! pragui_wa_ajustes()['chile'] ) {
			return $locale;
		}
		$locale['CL']['postcode'] = array( 'required' => false, 'hidden' => true );
		$locale['CL']['state']    = array_merge( $locale['CL']['state'] ?? array(), array( 'label' => 'Región' ) );
		$locale['CL']['city']     = array_merge( $locale['CL']['city'] ?? array(), array( 'label' => 'Comuna' ) );
		return $locale;
	}
);

/* ------------------------------------------------------------------ */
/* Ajustes: WooCommerce → WhatsApp                                     */
/* ------------------------------------------------------------------ */

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'woocommerce', 'Pedidos por WhatsApp', 'WhatsApp', 'manage_woocommerce', 'pragui-whatsapp', 'pragui_wa_pagina_ajustes' );
	},
	60
);

add_action(
	'admin_init',
	function () {
		register_setting(
			'pragui_wa',
			PRAGUI_WA_OPCION,
			array(
				'sanitize_callback' => function ( $v ) {
					return array(
						'numero'   => preg_replace( '/[^\d+ ]/', '', $v['numero'] ?? '' ),
						'consulta' => empty( $v['consulta'] ) ? 0 : 1,
						'chile'    => empty( $v['chile'] ) ? 0 : 1,
					);
				},
			)
		);
	}
);

function pragui_wa_pagina_ajustes() {
	$a = pragui_wa_ajustes();
	?>
	<div class="wrap">
		<h1>Pedidos por WhatsApp</h1>
		<p>Cuando un cliente termina su compra, ve un botón que abre WhatsApp con el pedido ya escrito. El pedido queda guardado en WooCommerce → Pedidos y el stock queda reservado.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'pragui_wa' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="pwa-numero">Número de WhatsApp</label></th>
					<td><input id="pwa-numero" name="<?php echo esc_attr( PRAGUI_WA_OPCION ); ?>[numero]" value="<?php echo esc_attr( $a['numero'] ); ?>" class="regular-text" placeholder="+56 9 1234 5678">
					<p class="description">El número donde quieres recibir los pedidos. Si queda vacío, no aparece ningún botón.</p></td>
				</tr>
				<tr>
					<th scope="row">Consultas</th>
					<td><label><input type="checkbox" name="<?php echo esc_attr( PRAGUI_WA_OPCION ); ?>[consulta]" value="1" <?php checked( $a['consulta'] ); ?>> Mostrar "Preguntar por WhatsApp" en cada producto</label></td>
				</tr>
				<tr>
					<th scope="row">Formulario de compra</th>
					<td><label><input type="checkbox" name="<?php echo esc_attr( PRAGUI_WA_OPCION ); ?>[chile]" value="1" <?php checked( $a['chile'] ); ?>> Adaptar a Chile: sin código postal, con Región y Comuna</label></td>
				</tr>
			</table>
			<?php submit_button( 'Guardar' ); ?>
		</form>
	</div>
	<?php
}
