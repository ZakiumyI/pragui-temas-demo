<?php
/**
 * Plugin Name: Pragui · Calma (premium para consultas)
 * Description: Bloques premium para psicología y salud: "Respira conmigo" (portada con una burbuja 3D que guía una respiración de un minuto) "Camino" (los pasos para empezar, sobre un paisaje con niebla que se despeja al bajar) y "Recorrido" (la página completa como una película por ese paisaje, con la consulta al final). Toman los colores de la paleta del sitio.
 * Version: 0.2.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: pragui-calma
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'init',
	function () {
		$v = filemtime( __DIR__ . '/build/calma.js' );
		wp_register_script_module( 'pragui-calma', plugins_url( 'build/calma.js', __FILE__ ), array(), $v );
		wp_register_style( 'pragui-calma', plugins_url( 'calma.css', __FILE__ ), array(), filemtime( __DIR__ . '/calma.css' ) );
		register_block_type( __DIR__ . '/blocks/respira' );
		register_block_type( __DIR__ . '/blocks/camino' );
		register_block_type( __DIR__ . '/blocks/recorrido' );
	}
);

add_action(
	'enqueue_block_editor_assets',
	function () {
		wp_enqueue_script( 'pragui-calma-editor', plugins_url( 'editor.js', __FILE__ ), array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components' ), filemtime( __DIR__ . '/editor.js' ), true );
	}
);
