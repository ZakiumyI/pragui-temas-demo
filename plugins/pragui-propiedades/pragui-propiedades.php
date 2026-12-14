<?php
/**
 * Plugin Name: Pragui · Propiedades
 * Description: Para corredores de propiedades: casas disponibles y vendidas con su ubicación aproximada, un mapa con la lista y filtros, la ficha de cada propiedad con "Agendar una visita", el formulario "Tasar mi casa" y las consultas en el panel. Versión premium: un recorrido en 3D por las casas disponibles.
 * Version: 0.1.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.7
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: pragui-propiedades
 */

defined( 'ABSPATH' ) || exit;

define( 'PRAGUI_PROP_DIR', __DIR__ );

require_once __DIR__ . '/inc/datos.php';
require_once __DIR__ . '/inc/admin.php';
require_once __DIR__ . '/inc/consultas.php';

add_action(
	'init',
	function () {
		$v = file_exists( __DIR__ . '/build/propiedades.js' ) ? filemtime( __DIR__ . '/build/propiedades.js' ) : '0';
		wp_register_script_module( 'pragui-propiedades', plugins_url( 'build/propiedades.js', __FILE__ ), array(), $v );
		wp_register_style( 'pragui-maplibre', plugins_url( 'build/maplibre-gl.css', __FILE__ ), array(), '5' );
		wp_register_style( 'pragui-propiedades', plugins_url( 'propiedades.css', __FILE__ ), array( 'pragui-maplibre' ), filemtime( __DIR__ . '/propiedades.css' ) );
		foreach ( array( 'mapa', 'grilla', 'ficha', 'tasacion', 'recorrido' ) as $b ) {
			register_block_type( __DIR__ . '/blocks/' . $b );
		}
		// Ficha de cada propiedad: funciona con cualquier tema de bloques.
		if ( function_exists( 'register_block_template' ) ) {
			register_block_template(
				'pragui-propiedades//single-propiedad',
				array(
					'title'       => 'Ficha de propiedad',
					'description' => 'Fotos, datos, ubicación y "Agendar una visita".',
					'post_types'  => array( 'propiedad' ),
					'content'     => '<!-- wp:template-part {"slug":"header","tagName":"header"} /--><!-- wp:group {"tagName":"main","layout":{"type":"default"}} --><main class="wp-block-group"><!-- wp:pragui/ficha /--></main><!-- /wp:group --><!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->',
				)
			);
		}
	}
);

/** Opciones del mapa y del contacto. */
function pragui_prop_ajustes() {
	return array_merge(
		array(
			'estilo'    => 'https://tiles.openfreemap.org/styles/positron',
			'whatsapp'  => '',
			'correo'    => get_option( 'admin_email' ),
			'corredora' => get_bloginfo( 'name' ),
			'zona'      => '',
		),
		(array) get_option( 'pragui_prop', array() )
	);
}

/** Datos de configuración que usa el JavaScript (mapa, envío de formularios, paleta). */
function pragui_prop_config_js( $extra = array() ) {
	$a = pragui_prop_ajustes();
	return array_merge(
		array(
			'estilo'   => esc_url_raw( $a['estilo'] ),
			'api'      => esc_url_raw( rest_url( 'pragui-propiedades/v1/' ) ),
			'whatsapp' => $a['whatsapp'] ? 'https://wa.me/' . preg_replace( '/\D/', '', $a['whatsapp'] ) : '',
		),
		$extra
	);
}
