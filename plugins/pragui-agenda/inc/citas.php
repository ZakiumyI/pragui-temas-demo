<?php
/**
 * Citas: tipo de contenido privado (no se publica ni sale en la API pública de WordPress).
 * Metadatos: _inicio, _fin (timestamps), _servicio, _modalidad, _nombre, _correo, _telefono, _motivo, _estado, _token.
 */

defined( 'ABSPATH' ) || exit;

const PRAGUI_AGENDA_ESTADOS = array(
	'pendiente'  => 'Por confirmar',
	'confirmada' => 'Confirmada',
	'cancelada'  => 'Cancelada',
);

add_action(
	'init',
	function () {
		register_post_type(
			'pragui_cita',
			array(
				'labels'          => array(
					'name'          => 'Citas',
					'singular_name' => 'Cita',
					'menu_name'     => 'Citas',
					'all_items'     => 'Todas las citas',
					'edit_item'     => 'Cita',
					'search_items'  => 'Buscar citas',
					'not_found'     => 'Todavía no hay citas.',
				),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => true,
				'show_in_rest'    => false,
				'menu_icon'       => 'dashicons-calendar-alt',
				'menu_position'   => 25,
				'supports'        => array( 'title' ),
				'capability_type' => 'post',
				'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap'    => true,
			)
		);
	}
);

/**
 * Guarda una cita. No revisa disponibilidad: eso lo hace quien llama.
 *
 * @return int|WP_Error
 */
function pragui_agenda_crear_cita( $servicio, DateTimeImmutable $inicio, $datos ) {
	$estado = 'manual' === pragui_agenda_ajustes()['confirmacion'] ? 'pendiente' : 'confirmada';
	$id     = wp_insert_post(
		array(
			'post_type'   => 'pragui_cita',
			'post_status' => 'private',
			'post_title'  => $datos['nombre'] . ' · ' . pragui_agenda_fecha_texto( $inicio ),
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		return $id;
	}
	$meta = array(
		'_inicio'    => $inicio->getTimestamp(),
		'_fin'       => $inicio->getTimestamp() + $servicio['minutos'] * 60,
		'_servicio'  => $servicio['nombre'],
		'_minutos'   => $servicio['minutos'],
		'_precio'    => $servicio['precio'],
		'_modalidad' => $datos['modalidad'],
		'_nombre'    => $datos['nombre'],
		'_correo'    => $datos['correo'],
		'_telefono'  => $datos['telefono'],
		'_motivo'    => $datos['motivo'],
		'_estado'    => $estado,
		'_token'     => wp_generate_password( 24, false ),
	);
	foreach ( $meta as $k => $v ) {
		update_post_meta( $id, $k, $v );
	}
	return $id;
}

function pragui_agenda_cita( $id ) {
	$post = get_post( $id );
	if ( ! $post || 'pragui_cita' !== $post->post_type ) {
		return null;
	}
	$c = array( 'id' => $post->ID );
	foreach ( array( 'inicio', 'fin', 'servicio', 'minutos', 'precio', 'modalidad', 'nombre', 'correo', 'telefono', 'motivo', 'estado', 'token' ) as $k ) {
		$c[ $k ] = get_post_meta( $post->ID, '_' . $k, true );
	}
	$c['fecha'] = ( new DateTimeImmutable( '@' . (int) $c['inicio'] ) )->setTimezone( wp_timezone() );
	return $c;
}

function pragui_agenda_cambiar_estado( $id, $estado ) {
	if ( ! isset( PRAGUI_AGENDA_ESTADOS[ $estado ] ) ) {
		return;
	}
	$antes = get_post_meta( $id, '_estado', true );
	update_post_meta( $id, '_estado', $estado );
	if ( $antes !== $estado ) {
		do_action( 'pragui_agenda_estado', $id, $estado, $antes );
	}
}

/** Enlace personal (va en el correo del paciente) para ver o cancelar su hora. */
function pragui_agenda_enlace_cita( $c ) {
	$pagina = get_option( 'pragui_agenda_pagina' );
	$base   = $pagina ? $pagina : home_url( '/' );
	return add_query_arg(
		array(
			'pragui_cita' => $c['id'],
			't'           => $c['token'],
		),
		$base
	) . '#agendar';
}

/** Cita pedida por el enlace personal, si el código es correcto. */
function pragui_agenda_cita_del_enlace() {
	if ( empty( $_GET['pragui_cita'] ) || empty( $_GET['t'] ) ) { // phpcs:ignore
		return null;
	}
	$c = pragui_agenda_cita( absint( $_GET['pragui_cita'] ) ); // phpcs:ignore
	if ( ! $c || ! hash_equals( (string) $c['token'], sanitize_text_field( wp_unslash( $_GET['t'] ) ) ) ) { // phpcs:ignore
		return null;
	}
	return $c;
}

/* El paciente cancela desde su enlace (formulario POST en el bloque de agenda). */
add_action(
	'template_redirect',
	function () {
		if ( empty( $_POST['pragui_cancelar'] ) ) { // phpcs:ignore
			return;
		}
		$c = pragui_agenda_cita_del_enlace();
		if ( ! $c || 'cancelada' === $c['estado'] || (int) $c['inicio'] < time() ) {
			return;
		}
		pragui_agenda_cambiar_estado( $c['id'], 'cancelada' );
		wp_safe_redirect( add_query_arg( 'cancelada', '1', remove_query_arg( 'cancelada' ) ) . '#agendar' );
		exit;
	}
);
