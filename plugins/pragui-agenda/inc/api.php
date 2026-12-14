<?php
/**
 * API de la agenda (la usa el bloque):
 *   GET  /wp-json/pragui-agenda/v1/disponibles?servicio=0&desde=2026-12-14&dias=14
 *   POST /wp-json/pragui-agenda/v1/reservar
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'pragui-agenda/v1',
			'/disponibles',
			array(
				'methods'             => 'GET',
				'permission_callback' => '__return_true',
				'args'                => array(
					'servicio' => array( 'type' => 'integer', 'default' => 0 ),
					'desde'    => array( 'type' => 'string', 'default' => '', 'pattern' => '^(\d{4}-\d{2}-\d{2})?$' ),
					'dias'     => array( 'type' => 'integer', 'default' => 14, 'minimum' => 1, 'maximum' => 60 ),
				),
				'callback'            => function ( WP_REST_Request $r ) {
					$s = pragui_agenda_servicios()[ (int) $r['servicio'] ] ?? null;
					if ( ! $s ) {
						return new WP_Error( 'servicio', 'Ese servicio no existe.', array( 'status' => 404 ) );
					}
					$res = rest_ensure_response( array( 'dias' => pragui_agenda_disponibles( $s, $r['dias'], $r['desde'] ? $r['desde'] : null ) ) );
					$res->header( 'Cache-Control', 'no-store' );
					return $res;
				},
			)
		);

		register_rest_route(
			'pragui-agenda/v1',
			'/reservar',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => 'pragui_agenda_api_reservar',
			)
		);
	}
);

function pragui_agenda_api_reservar( WP_REST_Request $r ) {
	// Trampa para robots: un campo oculto que las personas no llenan.
	if ( '' !== (string) $r['web'] ) {
		return new WP_Error( 'robot', 'No se pudo reservar.', array( 'status' => 400 ) );
	}
	// Máximo 5 reservas por hora desde la misma conexión.
	$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$clave = 'pragui_agenda_ip_' . md5( $ip );
	$veces = (int) get_transient( $clave );
	if ( $veces >= 5 ) {
		return new WP_Error( 'limite', 'Hiciste varias reservas seguidas. Escríbenos por WhatsApp si necesitas otra hora.', array( 'status' => 429 ) );
	}

	$s = pragui_agenda_servicios()[ (int) $r['servicio'] ] ?? null;
	if ( ! $s ) {
		return new WP_Error( 'servicio', 'Elige un tipo de atención.', array( 'status' => 400 ) );
	}
	$fecha = (string) $r['fecha'];
	$hora  = (string) $r['hora'];
	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $fecha ) || ! preg_match( '/^\d{2}:\d{2}$/', $hora ) ) {
		return new WP_Error( 'hora', 'Elige un día y una hora.', array( 'status' => 400 ) );
	}
	$datos = array(
		'nombre'    => sanitize_text_field( (string) $r['nombre'] ),
		'correo'    => sanitize_email( (string) $r['correo'] ),
		'telefono'  => preg_replace( '/[^\d+ ]/', '', (string) $r['telefono'] ),
		'motivo'    => sanitize_textarea_field( mb_substr( (string) $r['motivo'], 0, 600 ) ),
		'modalidad' => in_array( $r['modalidad'], $s['modalidades'], true ) ? $r['modalidad'] : $s['modalidades'][0],
	);
	$errores = array();
	if ( mb_strlen( $datos['nombre'] ) < 2 ) {
		$errores['nombre'] = 'Escribe tu nombre.';
	}
	if ( ! is_email( $datos['correo'] ) ) {
		$errores['correo'] = 'Revisa tu correo: ahí te llega la confirmación.';
	}
	if ( strlen( preg_replace( '/\D/', '', $datos['telefono'] ) ) < 8 ) {
		$errores['telefono'] = 'Escribe un teléfono para avisarte si hay cambios.';
	}
	if ( ! $r['acepto'] ) {
		$errores['acepto'] = 'Necesitamos tu autorización para guardar estos datos.';
	}
	if ( $errores ) {
		return new WP_Error( 'datos', 'Revisa los datos marcados.', array( 'status' => 400, 'campos' => $errores ) );
	}
	if ( ! pragui_agenda_hora_libre( $s, $fecha, $hora ) ) {
		return new WP_Error( 'ocupada', 'Esa hora se acaba de tomar. Elige otra, por favor.', array( 'status' => 409 ) );
	}

	$inicio = DateTimeImmutable::createFromFormat( 'Y-m-d H:i', $fecha . ' ' . $hora, wp_timezone() );
	$id     = pragui_agenda_crear_cita( $s, $inicio, $datos );
	if ( is_wp_error( $id ) ) {
		return new WP_Error( 'guardar', 'No se pudo guardar la reserva. Intenta de nuevo o escríbenos por WhatsApp.', array( 'status' => 500 ) );
	}
	set_transient( $clave, $veces + 1, HOUR_IN_SECONDS );
	$c = pragui_agenda_cita( $id );
	pragui_agenda_avisar_reserva( $c );

	$a = pragui_agenda_ajustes();
	return array(
		'ok'        => true,
		'estado'    => $c['estado'],
		'cuando'    => pragui_agenda_fecha_texto( $c['fecha'] ),
		'servicio'  => $c['servicio'],
		'modalidad' => $c['modalidad'],
		'lugar'     => 'online' === $c['modalidad'] ? $a['online'] : $a['direccion'],
		'inicioUtc' => gmdate( 'Ymd\THis\Z', (int) $c['inicio'] ),
		'finUtc'    => gmdate( 'Ymd\THis\Z', (int) $c['fin'] ),
		'titulo'    => $c['servicio'] . ' · ' . get_bloginfo( 'name' ),
		'enlace'    => pragui_agenda_enlace_cita( $c ),
	);
}
