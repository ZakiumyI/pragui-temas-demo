<?php
/**
 * Plugin Name: Pragui · Agenda de horas
 * Description: Reserva de horas en la web para profesionales (psicología, kinesiología, nutrición, estética...). El paciente elige servicio, día y hora; recibe un correo con su hora y un enlace para cancelar. La profesional ve y gestiona sus citas en el panel.
 * Version: 0.1.0
 * Author: Pragui
 * Author URI: https://pragui.com
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * License: GPLv2 or later
 * Text Domain: pragui-agenda
 */

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/inc/ajustes.php';
require_once __DIR__ . '/inc/horas.php';
require_once __DIR__ . '/inc/citas.php';
require_once __DIR__ . '/inc/api.php';
require_once __DIR__ . '/inc/correos.php';
require_once __DIR__ . '/inc/admin.php';

add_action(
	'init',
	function () {
		register_block_type( __DIR__ . '/blocks/agenda' );
		register_block_type( __DIR__ . '/blocks/proxima' );
	}
);

/** Nombres en español sin depender de las traducciones instaladas. */
function pragui_agenda_fecha_texto( DateTimeInterface $f, $con_hora = true ) {
	$dias  = array( 1 => 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo' );
	$meses = array( 1 => 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre' );
	$texto = $dias[ (int) $f->format( 'N' ) ] . ' ' . (int) $f->format( 'j' ) . ' de ' . $meses[ (int) $f->format( 'n' ) ];
	return $con_hora ? $texto . ', ' . $f->format( 'H:i' ) : $texto;
}

function pragui_agenda_precio( $monto ) {
	$monto = (int) $monto;
	return $monto ? '$' . number_format( $monto, 0, ',', '.' ) : '';
}
