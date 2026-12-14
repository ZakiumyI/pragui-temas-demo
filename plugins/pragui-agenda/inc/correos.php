<?php
/**
 * Correos: al paciente (su hora y enlace para cancelar) y a la profesional (nueva reserva o cancelación).
 */

defined( 'ABSPATH' ) || exit;

function pragui_agenda_detalle( $c ) {
	$a      = pragui_agenda_ajustes();
	$lineas = array(
		'Atención: ' . $c['servicio'] . ' (' . $c['minutos'] . ' minutos)',
		'Cuándo: ' . pragui_agenda_fecha_texto( $c['fecha'] ),
		'Modalidad: ' . ( 'online' === $c['modalidad'] ? 'online' : 'presencial' ),
	);
	if ( 'online' === $c['modalidad'] && $a['online'] ) {
		$lineas[] = $a['online'];
	} elseif ( 'presencial' === $c['modalidad'] && $a['direccion'] ) {
		$lineas[] = 'Dónde: ' . $a['direccion'];
	}
	if ( $c['precio'] ) {
		$lineas[] = 'Valor: ' . pragui_agenda_precio( $c['precio'] );
	}
	return implode( "\n", $lineas );
}

function pragui_agenda_avisar_reserva( $c ) {
	$a     = pragui_agenda_ajustes();
	$sitio = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	$por   = 'pendiente' === $c['estado'] ? 'Recibimos tu solicitud de hora. Te confirmaremos pronto.' : 'Tu hora quedó reservada.';

	$cuerpo = "Hola {$c['nombre']}:\n\n{$por}\n\n" . pragui_agenda_detalle( $c ) . "\n\n";
	if ( $a['nota'] ) {
		$cuerpo .= $a['nota'] . "\n\n";
	}
	$cuerpo .= "Si no puedes asistir, cancela aquí para liberar la hora:\n" . pragui_agenda_enlace_cita( $c ) . "\n\n{$sitio}";
	wp_mail( $c['correo'], "Tu hora en {$sitio}: " . pragui_agenda_fecha_texto( $c['fecha'] ), $cuerpo );

	if ( $a['correo'] ) {
		$aviso = "Nueva reserva de {$c['nombre']}.\n\n" . pragui_agenda_detalle( $c )
			. "\nCorreo: {$c['correo']}\nTeléfono: {$c['telefono']}\n"
			. ( $c['motivo'] ? "Motivo (opcional): {$c['motivo']}\n" : '' )
			. "\nVer en el panel: " . admin_url( 'post.php?post=' . $c['id'] . '&action=edit' );
		wp_mail( $a['correo'], 'Nueva reserva: ' . pragui_agenda_fecha_texto( $c['fecha'] ), $aviso );
	}
}

add_action(
	'pragui_agenda_estado',
	function ( $id, $estado ) {
		$c = pragui_agenda_cita( $id );
		if ( ! $c ) {
			return;
		}
		$a     = pragui_agenda_ajustes();
		$sitio = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
		if ( 'cancelada' === $estado ) {
			wp_mail( $c['correo'], "Hora cancelada en {$sitio}", "Hola {$c['nombre']}:\n\nTu hora del " . pragui_agenda_fecha_texto( $c['fecha'] ) . " quedó cancelada.\n\nSi quieres otra, puedes reservar en " . home_url( '/' ) . "\n\n{$sitio}" );
			if ( $a['correo'] ) {
				wp_mail( $a['correo'], 'Cita cancelada: ' . pragui_agenda_fecha_texto( $c['fecha'] ), "{$c['nombre']} canceló (o se canceló) la hora del " . pragui_agenda_fecha_texto( $c['fecha'] ) . '. La hora quedó libre en la agenda.' );
			}
		} elseif ( 'confirmada' === $estado ) {
			wp_mail( $c['correo'], "Hora confirmada en {$sitio}", "Hola {$c['nombre']}:\n\nTu hora está confirmada.\n\n" . pragui_agenda_detalle( $c ) . "\n\nPara cancelar: " . pragui_agenda_enlace_cita( $c ) . "\n\n{$sitio}" );
		}
	},
	10,
	2
);
