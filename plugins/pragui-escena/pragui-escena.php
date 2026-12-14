<?php
/**
 * Plugin Name: Pragui · Escena 3D del local
 * Description: Bloque de portada con el local en 3D (plan premium). El dueño edita textos, la pizarra y los puntos desde el editor.
 * Version: 0.2.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: pragui-escena
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'init',
	function () {
		register_block_type( __DIR__ );
	}
);

// La vista previa del editor importa el mismo módulo de la escena.
add_action(
	'enqueue_block_editor_assets',
	function () {
		$handle = generate_block_asset_handle( 'pragui/escena-local', 'editorScript' );
		$datos  = array(
			'modulo' => plugins_url( 'build/escena.js', __FILE__ ) . '?v=' . filemtime( __DIR__ . '/build/escena.js' ),
			'sitio'  => get_bloginfo( 'name' ),
		);
		wp_add_inline_script( $handle, 'window.praguiEscenaEditor = ' . wp_json_encode( $datos ) . ';', 'before' );
	}
);
