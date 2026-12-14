<?php
/**
 * Consultas: "Agendar una visita" (desde la ficha) y "Tasar mi casa". Se guardan como contenido privado,
 * se avisan por correo y se ven en Propiedades → Consultas.
 */

defined( 'ABSPATH' ) || exit;

const PRAGUI_PROP_CONSULTAS = array(
	'visita'   => 'Quiere visitar',
	'tasacion' => 'Quiere vender (tasación)',
);

add_action(
	'init',
	function () {
		register_post_type(
			'consulta_prop',
			array(
				'labels'          => array(
					'name'          => 'Consultas',
					'singular_name' => 'Consulta',
					'menu_name'     => 'Consultas',
					'all_items'     => 'Consultas',
					'edit_item'     => 'Consulta',
					'not_found'     => 'Todavía no hay consultas.',
				),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => 'edit.php?post_type=propiedad',
				'show_in_rest'    => false,
				'supports'        => array( 'title' ),
				'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
				'map_meta_cap'    => true,
			)
		);
	}
);

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'pragui-propiedades/v1',
			'/consulta',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => 'pragui_prop_api_consulta',
			)
		);
	}
);

function pragui_prop_api_consulta( WP_REST_Request $r ) {
	if ( '' !== (string) $r['web'] ) {
		return new WP_Error( 'robot', 'No se pudo enviar.', array( 'status' => 400 ) );
	}
	$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$clave = 'pragui_prop_ip_' . md5( $ip );
	$veces = (int) get_transient( $clave );
	if ( $veces >= 6 ) {
		return new WP_Error( 'limite', 'Enviaste varias consultas seguidas. Escríbeme por WhatsApp, por favor.', array( 'status' => 429 ) );
	}
	$tipo = isset( PRAGUI_PROP_CONSULTAS[ $r['tipo'] ] ) ? $r['tipo'] : 'visita';
	$d    = array(
		'nombre'    => sanitize_text_field( (string) $r['nombre'] ),
		'correo'    => sanitize_email( (string) $r['correo'] ),
		'telefono'  => preg_replace( '/[^\d+ ]/', '', (string) $r['telefono'] ),
		'mensaje'   => sanitize_textarea_field( mb_substr( (string) $r['mensaje'], 0, 1000 ) ),
		'propiedad' => absint( $r['propiedad'] ),
		'direccion' => sanitize_text_field( (string) $r['direccion'] ),
		'comuna'    => sanitize_text_field( (string) $r['comuna'] ),
		'tipo_prop' => sanitize_text_field( (string) $r['tipo_prop'] ),
		'm2'        => sanitize_text_field( (string) $r['m2'] ),
		'cuando'    => sanitize_text_field( (string) $r['cuando'] ),
	);
	$errores = array();
	if ( mb_strlen( $d['nombre'] ) < 2 ) {
		$errores['nombre'] = 'Escribe tu nombre.';
	}
	if ( ! is_email( $d['correo'] ) && strlen( preg_replace( '/\D/', '', $d['telefono'] ) ) < 8 ) {
		$errores['telefono'] = 'Deja un teléfono o un correo para contactarte.';
	}
	if ( 'tasacion' === $tipo && mb_strlen( $d['direccion'] . $d['comuna'] ) < 3 ) {
		$errores['comuna'] = 'Cuéntame en qué comuna está tu propiedad.';
	}
	if ( 'visita' === $tipo && ( ! $d['propiedad'] || 'propiedad' !== get_post_type( $d['propiedad'] ) ) ) {
		$errores['propiedad'] = 'No encontré la propiedad.';
	}
	if ( $errores ) {
		return new WP_Error( 'datos', 'Revisa los datos marcados.', array( 'status' => 400, 'campos' => $errores ) );
	}

	$sobre  = 'visita' === $tipo ? get_the_title( $d['propiedad'] ) : trim( $d['tipo_prop'] . ' en ' . $d['comuna'] );
	$id     = wp_insert_post(
		array(
			'post_type'   => 'consulta_prop',
			'post_status' => 'private',
			'post_title'  => $d['nombre'] . ' · ' . $sobre,
		)
	);
	update_post_meta( $id, '_tipo', $tipo );
	foreach ( $d as $k => $v ) {
		update_post_meta( $id, '_' . $k, $v );
	}
	set_transient( $clave, $veces + 1, HOUR_IN_SECONDS );

	$a      = pragui_prop_ajustes();
	$lineas = array( PRAGUI_PROP_CONSULTAS[ $tipo ] . ': ' . $sobre, 'Nombre: ' . $d['nombre'], 'Teléfono: ' . $d['telefono'], 'Correo: ' . $d['correo'] );
	if ( 'tasacion' === $tipo ) {
		$lineas[] = 'Dirección: ' . $d['direccion'] . ', ' . $d['comuna'];
		$lineas[] = 'Superficie: ' . $d['m2'];
	} else {
		$lineas[] = 'Propiedad: ' . get_permalink( $d['propiedad'] );
		$lineas[] = 'Cuándo puede: ' . $d['cuando'];
	}
	if ( $d['mensaje'] ) {
		$lineas[] = 'Mensaje: ' . $d['mensaje'];
	}
	if ( $a['correo'] ) {
		wp_mail( $a['correo'], 'Nueva consulta: ' . $sobre, implode( "\n", $lineas ) );
	}
	if ( is_email( $d['correo'] ) ) {
		$texto = 'visita' === $tipo
			? "Hola {$d['nombre']}:\n\nRecibí tu interés por visitar «{$sobre}». Te contacto pronto para coordinar el día.\n\n" . get_permalink( $d['propiedad'] )
			: "Hola {$d['nombre']}:\n\nRecibí tu solicitud de tasación. Te contacto pronto para coordinar una visita a tu propiedad.";
		wp_mail( $d['correo'], 'Recibí tu consulta · ' . $a['corredora'], $texto . "\n\n" . $a['corredora'] );
	}
	return array( 'ok' => true );
}

/* Lista de consultas en el panel */
add_filter(
	'manage_consulta_prop_posts_columns',
	fn( $c ) => array( 'cb' => $c['cb'], 'title' => 'Consulta', 'pc_tipo' => 'Tipo', 'pc_contacto' => 'Contacto', 'date' => 'Fecha' )
);
add_action(
	'manage_consulta_prop_posts_custom_column',
	function ( $col, $id ) {
		if ( 'pc_tipo' === $col ) {
			echo esc_html( PRAGUI_PROP_CONSULTAS[ get_post_meta( $id, '_tipo', true ) ] ?? '' );
		} elseif ( 'pc_contacto' === $col ) {
			$tel = get_post_meta( $id, '_telefono', true );
			echo esc_html( $tel );
			if ( $tel ) {
				printf( ' · <a href="https://wa.me/%s" target="_blank" rel="noopener">WhatsApp</a>', esc_attr( preg_replace( '/\D/', '', $tel ) ) );
			}
			echo '<br>' . esc_html( get_post_meta( $id, '_correo', true ) );
		}
	},
	10,
	2
);
add_filter( 'display_post_states', fn( $e, $p ) => 'consulta_prop' === $p->post_type ? array() : $e, 10, 2 );
add_action(
	'add_meta_boxes_consulta_prop',
	function () {
		remove_meta_box( 'submitdiv', 'consulta_prop', 'side' );
		add_meta_box(
			'pragui_consulta',
			'Datos de la consulta',
			function ( $post ) {
				echo '<table class="form-table" role="presentation">';
				foreach ( array( 'nombre' => 'Nombre', 'telefono' => 'Teléfono', 'correo' => 'Correo', 'direccion' => 'Dirección', 'comuna' => 'Comuna', 'tipo_prop' => 'Tipo', 'm2' => 'Superficie', 'cuando' => 'Cuándo puede', 'mensaje' => 'Mensaje' ) as $k => $t ) {
					$v = get_post_meta( $post->ID, '_' . $k, true );
					if ( '' !== $v ) {
						printf( '<tr><th>%s</th><td>%s</td></tr>', esc_html( $t ), nl2br( esc_html( $v ) ) );
					}
				}
				$p = (int) get_post_meta( $post->ID, '_propiedad', true );
				if ( $p ) {
					printf( '<tr><th>Propiedad</th><td><a href="%s">%s</a></td></tr>', esc_url( get_permalink( $p ) ), esc_html( get_the_title( $p ) ) );
				}
				echo '</table>';
			},
			'consulta_prop',
			'normal',
			'high'
		);
	}
);
add_action( 'admin_head', function () {
	if ( 'consulta_prop' === get_current_screen()->post_type ) {
		echo '<style>#titlediv,.page-title-action{display:none}</style>';
	}
} );
