<?php
/**
 * Ajustes de la agenda (opción "pragui_agenda"): servicios, horario semanal, días bloqueados y avisos.
 */

defined( 'ABSPATH' ) || exit;

function pragui_agenda_defecto() {
	return array(
		'servicios'    => "Sesión de psicoterapia | 50 | 38000 | ambas | Adultos desde los 18 años.\nPrimera entrevista | 50 | 30000 | ambas | Para conocernos y ver si este espacio te sirve.",
		'horario'      => array(
			1 => '09:00-13:00, 15:00-19:00',
			2 => '09:00-13:00, 15:00-19:00',
			3 => '15:00-20:00',
			4 => '09:00-13:00, 15:00-19:00',
			5 => '09:00-14:00',
			6 => '',
			7 => '',
		),
		'intervalo'    => 60,
		'anticipacion' => 12,
		'dias'         => 30,
		'bloqueos'     => '',
		'confirmacion' => 'auto',
		'correo'       => get_option( 'admin_email' ),
		'whatsapp'     => '',
		'direccion'    => '',
		'online'       => 'El día antes te envío por correo el enlace de la videollamada.',
		'nota'         => '',
	);
}

function pragui_agenda_ajustes() {
	$guardado = get_option( 'pragui_agenda', array() );
	$a        = array_merge( pragui_agenda_defecto(), is_array( $guardado ) ? $guardado : array() );
	$a['horario'] = array_replace( pragui_agenda_defecto()['horario'], (array) $a['horario'] );
	return $a;
}

/**
 * Servicios como lista: Nombre | minutos | precio | modalidad (presencial, online o ambas) | descripción
 */
function pragui_agenda_servicios() {
	$lista = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) pragui_agenda_ajustes()['servicios'] ) as $linea ) {
		$p = array_map( 'trim', explode( '|', $linea ) );
		if ( '' === $p[0] ) {
			continue;
		}
		$modalidad = strtolower( $p[3] ?? 'ambas' );
		$lista[]   = array(
			'id'          => count( $lista ),
			'nombre'      => $p[0],
			'minutos'     => max( 10, (int) ( $p[1] ?? 50 ) ),
			'precio'      => (int) preg_replace( '/\D/', '', $p[2] ?? '0' ),
			'modalidades' => in_array( $modalidad, array( 'presencial', 'online' ), true ) ? array( $modalidad ) : array( 'presencial', 'online' ),
			'descripcion' => $p[4] ?? '',
		);
	}
	return $lista;
}

/** Bloques de atención de un día de la semana (1 = lunes): [[inicio, fin] en minutos desde las 00:00]. */
function pragui_agenda_bloques_dia( $dia_semana ) {
	$texto   = (string) ( pragui_agenda_ajustes()['horario'][ $dia_semana ] ?? '' );
	$bloques = array();
	if ( preg_match_all( '/(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/', $texto, $m, PREG_SET_ORDER ) ) {
		foreach ( $m as $x ) {
			$ini = (int) $x[1] * 60 + (int) $x[2];
			$fin = (int) $x[3] * 60 + (int) $x[4];
			if ( $fin > $ini ) {
				$bloques[] = array( $ini, $fin );
			}
		}
	}
	return $bloques;
}

function pragui_agenda_bloqueos() {
	preg_match_all( '/\d{4}-\d{2}-\d{2}/', (string) pragui_agenda_ajustes()['bloqueos'], $m );
	return $m[0];
}
