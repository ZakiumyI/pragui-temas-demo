<?php
/**
 * Demo "Valentina Soto, psicóloga": web profesional con agenda de horas (plugin pragui-agenda).
 * Persona y datos ficticios.
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_psicologa() {
	if ( ! function_exists( 'pragui_img' ) ) {
		return new WP_Error( 'sin_tema', 'Falta activar el tema Pragui.' );
	}
	if ( ! function_exists( 'pragui_agenda_ajustes' ) ) {
		return new WP_Error( 'sin_agenda', 'Falta activar el plugin Pragui · Agenda de horas.' );
	}

	update_option( 'blogname', 'Valentina Soto' );
	update_option( 'blogdescription', 'Psicóloga clínica de adultos' );
	update_option( 'timezone_string', 'America/Santiago' );
	update_option( 'date_format', 'j \d\e F \d\e Y' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_estilo_defecto', 'salvia' );
	update_option( 'pragui_estilos_demo', array( 'salvia', 'bruma', 'marea', 'minimal' ) );

	update_option(
		'pragui_agenda',
		array_merge(
			pragui_agenda_defecto(),
			array(
				'servicios' => "Sesión de psicoterapia | 50 | 38000 | ambas | Adultos desde los 18 años.\nPrimera entrevista | 50 | 30000 | ambas | Para conocernos y ver si este espacio te sirve.\nSesión online desde el extranjero | 50 | 42000 | online | Para chilenos que viven fuera. Valor en pesos.",
				'correo'    => get_option( 'admin_email' ),
				'whatsapp'  => '56900000000',
				'direccion' => 'Av. Providencia 2133, oficina 604, Providencia',
				'online'    => 'El día antes te envío por correo el enlace de la videollamada.',
				'nota'      => 'Si necesitas cancelar, avísame con al menos 24 horas. Al final de la sesión te entrego boleta de honorarios para reembolso.',
			)
		)
	);

	// Algunas horas ya tomadas, para que la agenda se vea real (nombres ficticios).
	if ( ! get_posts( array( 'post_type' => 'pragui_cita', 'post_status' => 'any', 'numberposts' => 1 ) ) ) {
		$servicios = pragui_agenda_servicios();
		$tomadas   = array(
			array( 1, '10:00', 'Camila Fuentes', 'presencial' ),
			array( 1, '16:00', 'Rodrigo Pérez', 'online' ),
			array( 2, '09:00', 'Antonia Muñoz', 'presencial' ),
			array( 2, '17:00', 'Felipe Araya', 'online' ),
			array( 3, '11:00', 'Josefa Contreras', 'presencial' ),
			array( 4, '15:00', 'Ignacio Rojas', 'online' ),
		);
		$hoy = new DateTimeImmutable( 'today', wp_timezone() );
		foreach ( $tomadas as list( $dias, $hora, $nombre, $modalidad ) ) {
			$fecha = $hoy->modify( "+{$dias} days" );
			if ( in_array( (int) $fecha->format( 'N' ), array( 6, 7 ), true ) ) {
				$fecha = $fecha->modify( 'next monday' );
			}
			list( $h, $m ) = array_map( 'intval', explode( ':', $hora ) );
			pragui_agenda_crear_cita(
				$servicios[0],
				$fecha->setTime( $h, $m ),
				array(
					'nombre'    => $nombre,
					'correo'    => 'paciente@example.com',
					'telefono'  => '+56 9 0000 0000',
					'motivo'    => '',
					'modalidad' => $modalidad,
				)
			);
		}
	}

	$contenido = pragui_demo_patrones( array( 'psico-portada', 'psico-sobre-mi', 'psico-motivos', 'psico-pasos', 'psico-valores', 'psico-agenda', 'psico-preguntas', 'psico-contacto' ) );
	$inicio    = pragui_demo_pagina( 'inicio', 'Inicio', $contenido );
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );
	update_option( 'pragui_agenda_pagina', get_permalink( $inicio ) );

	// Fuera las páginas de otras demos y las de ejemplo de WordPress.
	foreach ( get_posts( array( 'post_type' => 'page', 'numberposts' => -1, 'exclude' => array( $inicio ), 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}
	foreach ( get_posts( array( 'post_type' => 'post', 'numberposts' => -1, 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}

	$menu = pragui_demo_menu(
		'Menú consulta',
		array(
			'Sobre mí'  => '#sobre-mi',
			'Atención'  => '#atencion',
			'Valores'   => '#valores',
			'Preguntas' => '#preguntas',
			'Contacto'  => '#contacto',
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"right"}} -->
<div class="wp-block-group"><!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /-->

<!-- wp:buttons {"className":"boton-agendar"} -->
<div class="wp-block-buttons boton-agendar"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#agendar">Agendar</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);

	flush_rewrite_rules();
	return $inicio;
}

/**
 * Versión premium: la página es un recorrido por un paisaje 3D (bloque Recorrido del plugin pragui-calma).
 * Se agenda al final del camino; después quedan las preguntas frecuentes y el contacto.
 */
function pragui_demo_psicologa_premium() {
	$inicio = pragui_demo_psicologa();
	if ( is_wp_error( $inicio ) ) {
		return $inicio;
	}
	if ( ! WP_Block_Type_Registry::get_instance()->is_registered( 'pragui/recorrido' ) ) {
		return new WP_Error( 'sin_calma', 'Falta activar el plugin Pragui · Calma.' );
	}
	$contenido = pragui_demo_patrones( array( 'psico-recorrido', 'psico-preguntas', 'psico-contacto' ) );
	pragui_demo_pagina( 'inicio', 'Inicio', $contenido );

	// En la película se agenda al final del camino: el menú no tiene botón "Agendar".
	$menu = pragui_demo_menu(
		'Menú consulta',
		array(
			'Sobre mí'      => '#sobre-mi',
			'Atención'      => '#atencion',
			'Cómo empezar'  => '#como-trabajo',
			'Valores'       => '#valores',
			'Preguntas'     => '#preguntas',
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /--></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);
	return $inicio;
}
