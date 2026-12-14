<?php
/**
 * Plugin Name: Pragui · Escena 3D del local
 * Description: Bloque de portada con el local en 3D (plan premium). El dueño edita textos, la pizarra y los puntos desde el editor.
 * Version: 0.1.0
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
