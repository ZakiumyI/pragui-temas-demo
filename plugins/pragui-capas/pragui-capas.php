<?php
/**
 * Plugin Name: Pragui · Capas (portafolio premium)
 * Description: Bloque "Capas": la página en capas a pantalla completa que suben una sobre otra, sobre un campo de partículas que cambia de forma con cada capa y reacciona al cursor. Los colores salen de la paleta del sitio.
 * Version: 0.1.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: pragui-capas
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'init',
	function () {
		wp_register_script_module( 'pragui-capas', plugins_url( 'build/capas.js', __FILE__ ), array(), filemtime( __DIR__ . '/build/capas.js' ) );
		wp_register_style( 'pragui-capas', plugins_url( 'capas.css', __FILE__ ), array(), filemtime( __DIR__ . '/capas.css' ) );
		register_block_type( __DIR__ . '/blocks/capas' );
	}
);

/* La tipografía de los titulares grandes viaja con el plugin (Big Shoulders Display, licencia OFL). */
add_action(
	'wp_head',
	function () {
		if ( has_block( 'pragui/capas' ) ) {
			printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( plugins_url( 'fonts/big-shoulders-display-latin-wght-normal.woff2', __FILE__ ) ) );
		}
	},
	5
);

add_action(
	'enqueue_block_editor_assets',
	function () {
		wp_enqueue_script( 'pragui-capas-editor', plugins_url( 'editor.js', __FILE__ ), array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components' ), filemtime( __DIR__ . '/editor.js' ), true );
	}
);
