<?php
/**
 * Cálculo de horas disponibles: horario semanal − días bloqueados − citas tomadas − anticipación mínima.
 */

defined( 'ABSPATH' ) || exit;

/** Citas que ocupan horario (pendientes o confirmadas) entre dos instantes: [[inicio, fin], ...] en timestamps. */
function pragui_agenda_ocupado( $desde, $hasta ) {
	$ids = get_posts(
		array(
			'post_type'   => 'pragui_cita',
			'post_status' => 'any',
			'numberposts' => -1,
			'fields'      => 'ids',
			'meta_query'  => array( // phpcs:ignore
				array( 'key' => '_inicio', 'value' => array( $desde - DAY_IN_SECONDS, $hasta ), 'compare' => 'BETWEEN', 'type' => 'NUMERIC' ),
				array( 'key' => '_estado', 'value' => array( 'pendiente', 'confirmada' ), 'compare' => 'IN' ),
			),
		)
	);
	$ocupado = array();
	foreach ( $ids as $id ) {
		$ocupado[] = array( (int) get_post_meta( $id, '_inicio', true ), (int) get_post_meta( $id, '_fin', true ) );
	}
	return $ocupado;
}

/**
 * Días con horas libres para un servicio.
 *
 * @return array [ ['fecha' => 'Y-m-d', 'texto' => 'martes 16 de diciembre', 'horas' => ['09:00', ...]], ... ] (incluye días sin horas)
 */
function pragui_agenda_disponibles( $servicio, $dias = null, $desde_fecha = null ) {
	$a     = pragui_agenda_ajustes();
	$tz    = wp_timezone();
	$ahora = new DateTimeImmutable( 'now', $tz );
	$dias  = $dias ? (int) $dias : (int) $a['dias'];
	$dias  = max( 1, min( 90, $dias ) );
	$hoy   = $ahora->setTime( 0, 0 );
	$desde = $desde_fecha ? DateTimeImmutable::createFromFormat( '!Y-m-d', $desde_fecha, $tz ) : $hoy;
	if ( ! $desde || $desde < $hoy ) {
		$desde = $hoy;
	}
	$limite_dias = $hoy->modify( '+' . (int) $a['dias'] . ' days' );
	$minimo      = $ahora->getTimestamp() + (int) $a['anticipacion'] * HOUR_IN_SECONDS;
	$paso        = max( 10, (int) $a['intervalo'] ) * 60;
	$duracion    = (int) $servicio['minutos'] * 60;
	$bloqueos    = pragui_agenda_bloqueos();
	$fin_rango   = $desde->modify( '+' . $dias . ' days' );
	$ocupado     = pragui_agenda_ocupado( $desde->getTimestamp(), $fin_rango->getTimestamp() );

	$salida = array();
	for ( $d = $desde; $d < $fin_rango; $d = $d->modify( '+1 day' ) ) {
		$fecha = $d->format( 'Y-m-d' );
		$horas = array();
		if ( $d <= $limite_dias && ! in_array( $fecha, $bloqueos, true ) ) {
			foreach ( pragui_agenda_bloques_dia( (int) $d->format( 'N' ) ) as list( $ini, $fin ) ) {
				for ( $m = $ini; $m * 60 + $duracion <= $fin * 60; $m += $paso / 60 ) {
					$inicio = $d->setTime( intdiv( $m, 60 ), $m % 60 )->getTimestamp();
					if ( $inicio < $minimo ) {
						continue;
					}
					$choca = false;
					foreach ( $ocupado as list( $oi, $of ) ) {
						if ( $inicio < $of && $inicio + $duracion > $oi ) {
							$choca = true;
							break;
						}
					}
					if ( ! $choca ) {
						$horas[] = sprintf( '%02d:%02d', intdiv( $m, 60 ), $m % 60 );
					}
				}
			}
		}
		$salida[] = array(
			'fecha' => $fecha,
			'texto' => pragui_agenda_fecha_texto( $d, false ),
			'horas' => $horas,
		);
	}
	return $salida;
}

/** ¿Sigue libre esta hora? (se revisa justo antes de guardar la reserva) */
function pragui_agenda_hora_libre( $servicio, $fecha, $hora ) {
	foreach ( pragui_agenda_disponibles( $servicio, 1, $fecha ) as $dia ) {
		if ( $dia['fecha'] === $fecha && in_array( $hora, $dia['horas'], true ) ) {
			return true;
		}
	}
	return false;
}

/** Primera hora libre del primer servicio, o null. */
function pragui_agenda_proxima() {
	$servicios = pragui_agenda_servicios();
	if ( ! $servicios ) {
		return null;
	}
	foreach ( pragui_agenda_disponibles( $servicios[0], 21 ) as $dia ) {
		if ( $dia['horas'] ) {
			return DateTimeImmutable::createFromFormat( 'Y-m-d H:i', $dia['fecha'] . ' ' . $dia['horas'][0], wp_timezone() );
		}
	}
	return null;
}
