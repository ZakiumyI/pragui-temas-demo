<?php
/**
 * Panel: lista de citas (con confirmar y cancelar), ficha de cada cita y ajustes de horario y servicios.
 */

defined( 'ABSPATH' ) || exit;

/* ---------- Lista de citas ---------- */

add_filter(
	'manage_pragui_cita_posts_columns',
	function () {
		return array(
			'cb'        => '<input type="checkbox" />',
			'cuando'    => 'Fecha y hora',
			'title'     => 'Paciente',
			'servicio'  => 'Atención',
			'modalidad' => 'Modalidad',
			'contacto'  => 'Contacto',
			'estado'    => 'Estado',
		);
	}
);

add_action(
	'manage_pragui_cita_posts_custom_column',
	function ( $col, $id ) {
		$c = pragui_agenda_cita( $id );
		switch ( $col ) {
			case 'cuando':
				echo '<strong>' . esc_html( ucfirst( pragui_agenda_fecha_texto( $c['fecha'] ) ) ) . '</strong>';
				if ( (int) $c['inicio'] < time() ) {
					echo '<br><span style="color:#777">Ya pasó</span>';
				}
				break;
			case 'servicio':
				echo esc_html( $c['servicio'] );
				break;
			case 'modalidad':
				echo 'online' === $c['modalidad'] ? 'Online' : 'Presencial';
				break;
			case 'contacto':
				printf( '<a href="mailto:%1$s">%1$s</a><br>%2$s', esc_attr( $c['correo'] ), esc_html( $c['telefono'] ) );
				break;
			case 'estado':
				$colores = array( 'pendiente' => '#b26a00', 'confirmada' => '#1d7a46', 'cancelada' => '#8a8a8a' );
				printf( '<span style="font-weight:600;color:%s">%s</span>', esc_attr( $colores[ $c['estado'] ] ?? '#333' ), esc_html( PRAGUI_AGENDA_ESTADOS[ $c['estado'] ] ?? $c['estado'] ) );
				break;
		}
	},
	10,
	2
);

// El nombre del paciente (no el título interno) en la columna "Paciente".
add_filter(
	'the_title',
	function ( $titulo, $id = 0 ) {
		if ( is_admin() && $id && 'pragui_cita' === get_post_type( $id ) ) {
			$nombre = get_post_meta( $id, '_nombre', true );
			return $nombre ? $nombre : $titulo;
		}
		return $titulo;
	},
	10,
	2
);

// Por defecto: las próximas primero.
add_action(
	'pre_get_posts',
	function ( $q ) {
		if ( ! is_admin() || ! $q->is_main_query() || 'pragui_cita' !== $q->get( 'post_type' ) ) {
			return;
		}
		$q->set( 'meta_key', '_inicio' );
		$q->set( 'orderby', 'meta_value_num' );
		if ( empty( $_GET['pasadas'] ) ) { // phpcs:ignore
			$q->set( 'order', 'ASC' );
			$q->set( 'meta_query', array( array( 'key' => '_inicio', 'value' => time() - DAY_IN_SECONDS, 'compare' => '>=', 'type' => 'NUMERIC' ) ) );
		} else {
			$q->set( 'order', 'DESC' );
		}
	}
);

add_filter(
	'views_edit-pragui_cita',
	function () {
		$pasadas = ! empty( $_GET['pasadas'] ); // phpcs:ignore
		$base    = admin_url( 'edit.php?post_type=pragui_cita' );
		return array(
			'proximas' => sprintf( '<a href="%s" %s>Próximas</a>', esc_url( $base ), $pasadas ? '' : 'class="current"' ),
			'pasadas'  => sprintf( '<a href="%s" %s>Todas, de la más reciente</a>', esc_url( add_query_arg( 'pasadas', 1, $base ) ), $pasadas ? 'class="current"' : '' ),
		);
	}
);

add_filter(
	'post_row_actions',
	function ( $acciones, $post ) {
		if ( 'pragui_cita' !== $post->post_type ) {
			return $acciones;
		}
		$estado   = get_post_meta( $post->ID, '_estado', true );
		$acciones = array( 'edit' => sprintf( '<a href="%s">Ver ficha</a>', esc_url( get_edit_post_link( $post->ID ) ) ) );
		foreach ( array( 'confirmada' => 'Confirmar', 'cancelada' => 'Cancelar' ) as $nuevo => $texto ) {
			if ( $estado !== $nuevo ) {
				$url               = wp_nonce_url( admin_url( 'admin-post.php?action=pragui_cita_estado&cita=' . $post->ID . '&estado=' . $nuevo ), 'pragui_cita_' . $post->ID );
				$acciones[ $nuevo ] = sprintf( '<a href="%s">%s</a>', esc_url( $url ), $texto );
			}
		}
		return $acciones;
	},
	10,
	2
);

add_action(
	'admin_post_pragui_cita_estado',
	function () {
		$id = absint( $_GET['cita'] ?? 0 ); // phpcs:ignore
		check_admin_referer( 'pragui_cita_' . $id );
		if ( ! current_user_can( 'edit_post', $id ) ) {
			wp_die( 'Sin permiso.' );
		}
		pragui_agenda_cambiar_estado( $id, sanitize_key( $_GET['estado'] ?? '' ) ); // phpcs:ignore
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'edit.php?post_type=pragui_cita' ) );
		exit;
	}
);

add_filter(
	'bulk_actions-edit-pragui_cita',
	function ( $a ) {
		unset( $a['edit'] );
		return $a;
	}
);

/* ---------- Ficha de una cita ---------- */

add_action(
	'add_meta_boxes_pragui_cita',
	function () {
		remove_meta_box( 'submitdiv', 'pragui_cita', 'side' );
		add_meta_box(
			'pragui_cita_ficha',
			'Datos de la cita',
			function ( $post ) {
				$c = pragui_agenda_cita( $post->ID );
				wp_nonce_field( 'pragui_cita_guardar', 'pragui_cita_nonce' );
				$filas = array(
					'Paciente'  => esc_html( $c['nombre'] ),
					'Cuándo'    => esc_html( ucfirst( pragui_agenda_fecha_texto( $c['fecha'] ) ) ) . ' (' . (int) $c['minutos'] . ' min)',
					'Atención'  => esc_html( $c['servicio'] ) . ( $c['precio'] ? ' · ' . esc_html( pragui_agenda_precio( $c['precio'] ) ) : '' ),
					'Modalidad' => 'online' === $c['modalidad'] ? 'Online' : 'Presencial',
					'Correo'    => sprintf( '<a href="mailto:%1$s">%1$s</a>', esc_attr( $c['correo'] ) ),
					'Teléfono'  => sprintf( '%1$s · <a href="https://wa.me/%2$s" target="_blank" rel="noopener">WhatsApp</a>', esc_html( $c['telefono'] ), esc_attr( preg_replace( '/\D/', '', $c['telefono'] ) ) ),
					'Motivo'    => $c['motivo'] ? nl2br( esc_html( $c['motivo'] ) ) : '<em>No indicó</em>',
				);
				echo '<table class="form-table" role="presentation">';
				foreach ( $filas as $k => $v ) {
					echo '<tr><th scope="row">' . esc_html( $k ) . '</th><td>' . $v . '</td></tr>'; // phpcs:ignore
				}
				echo '<tr><th scope="row"><label for="pragui_estado">Estado</label></th><td><select name="pragui_estado" id="pragui_estado">';
				foreach ( PRAGUI_AGENDA_ESTADOS as $k => $v ) {
					printf( '<option value="%s" %s>%s</option>', esc_attr( $k ), selected( $c['estado'], $k, false ), esc_html( $v ) );
				}
				echo '</select><p class="description">Al confirmar o cancelar, se le avisa por correo al paciente.</p></td></tr></table>';
				submit_button( 'Guardar' );
			},
			'pragui_cita',
			'normal',
			'high'
		);
	}
);

add_action(
	'save_post_pragui_cita',
	function ( $id ) {
		if ( ! isset( $_POST['pragui_cita_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['pragui_cita_nonce'] ), 'pragui_cita_guardar' ) || ! current_user_can( 'edit_post', $id ) ) {
			return;
		}
		pragui_agenda_cambiar_estado( $id, sanitize_key( wp_unslash( $_POST['pragui_estado'] ?? '' ) ) );
	}
);

// La ficha no usa el editor de título.
add_action(
	'admin_head',
	function () {
		if ( 'pragui_cita' === get_current_screen()->post_type ) {
			echo '<style>#titlediv,.page-title-action,#minor-publishing{display:none}</style>';
		}
	}
);

/* ---------- Ajustes ---------- */

add_action(
	'admin_menu',
	function () {
		add_submenu_page(
			'edit.php?post_type=pragui_cita',
			'Horario y servicios',
			'Horario y servicios',
			'manage_options',
			'pragui-agenda',
			'pragui_agenda_pagina_ajustes'
		);
	}
);

add_action(
	'admin_init',
	function () {
		register_setting(
			'pragui_agenda',
			'pragui_agenda',
			array(
				'type'              => 'array',
				'sanitize_callback' => function ( $v ) {
					$v = (array) $v;
					$r = array(
						'servicios'    => sanitize_textarea_field( $v['servicios'] ?? '' ),
						'horario'      => array(),
						'intervalo'    => max( 10, absint( $v['intervalo'] ?? 60 ) ),
						'anticipacion' => absint( $v['anticipacion'] ?? 12 ),
						'dias'         => min( 180, max( 1, absint( $v['dias'] ?? 30 ) ) ),
						'bloqueos'     => sanitize_textarea_field( $v['bloqueos'] ?? '' ),
						'confirmacion' => ( $v['confirmacion'] ?? '' ) === 'manual' ? 'manual' : 'auto',
						'correo'       => sanitize_email( $v['correo'] ?? '' ),
						'whatsapp'     => preg_replace( '/\D/', '', $v['whatsapp'] ?? '' ),
						'direccion'    => sanitize_text_field( $v['direccion'] ?? '' ),
						'online'       => sanitize_text_field( $v['online'] ?? '' ),
						'nota'         => sanitize_textarea_field( $v['nota'] ?? '' ),
					);
					for ( $d = 1; $d <= 7; $d++ ) {
						$r['horario'][ $d ] = sanitize_text_field( $v['horario'][ $d ] ?? '' );
					}
					return $r;
				},
			)
		);
	}
);

function pragui_agenda_pagina_ajustes() {
	$a    = pragui_agenda_ajustes();
	$dias = array( 1 => 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo' );
	$n    = 'pragui_agenda';
	?>
	<div class="wrap">
		<h1>Horario y servicios</h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'pragui_agenda' ); ?>
			<h2>Qué atiendes</h2>
			<table class="form-table" role="presentation">
				<tr><th scope="row"><label for="pa-serv">Servicios</label></th><td>
					<textarea id="pa-serv" class="large-text code" rows="5" name="<?php echo esc_attr( $n ); ?>[servicios]"><?php echo esc_textarea( $a['servicios'] ); ?></textarea>
					<p class="description">Uno por línea: <code>Nombre | minutos | precio | presencial, online o ambas | descripción corta</code></p>
				</td></tr>
			</table>
			<h2>Cuándo atiendes</h2>
			<table class="form-table" role="presentation">
				<?php foreach ( $dias as $i => $dia ) : ?>
					<tr><th scope="row"><label for="pa-d<?php echo (int) $i; ?>"><?php echo esc_html( $dia ); ?></label></th><td>
						<input id="pa-d<?php echo (int) $i; ?>" class="regular-text" name="<?php echo esc_attr( $n ); ?>[horario][<?php echo (int) $i; ?>]" value="<?php echo esc_attr( $a['horario'][ $i ] ); ?>" placeholder="Sin atención">
					</td></tr>
				<?php endforeach; ?>
				<tr><th scope="row"></th><td><p class="description">Por ejemplo <code>09:00-13:00, 15:00-19:00</code>. Vacío = ese día no atiendes.</p></td></tr>
				<tr><th scope="row"><label for="pa-int">Una hora cada</label></th><td><input id="pa-int" type="number" min="10" step="5" name="<?php echo esc_attr( $n ); ?>[intervalo]" value="<?php echo (int) $a['intervalo']; ?>"> minutos <p class="description">Con sesiones de 50 minutos, 60 deja 10 minutos entre pacientes.</p></td></tr>
				<tr><th scope="row"><label for="pa-ant">Reservar con al menos</label></th><td><input id="pa-ant" type="number" min="0" name="<?php echo esc_attr( $n ); ?>[anticipacion]" value="<?php echo (int) $a['anticipacion']; ?>"> horas de anticipación</td></tr>
				<tr><th scope="row"><label for="pa-dias">Mostrar hasta</label></th><td><input id="pa-dias" type="number" min="1" max="180" name="<?php echo esc_attr( $n ); ?>[dias]" value="<?php echo (int) $a['dias']; ?>"> días hacia adelante</td></tr>
				<tr><th scope="row"><label for="pa-blq">Días sin atención</label></th><td><textarea id="pa-blq" rows="3" class="regular-text" name="<?php echo esc_attr( $n ); ?>[bloqueos]" placeholder="2026-12-25"><?php echo esc_textarea( $a['bloqueos'] ); ?></textarea><p class="description">Feriados o vacaciones, una fecha por línea (año-mes-día).</p></td></tr>
			</table>
			<h2>Confirmación y avisos</h2>
			<table class="form-table" role="presentation">
				<tr><th scope="row">Las reservas</th><td>
					<label><input type="radio" name="<?php echo esc_attr( $n ); ?>[confirmacion]" value="auto" <?php checked( $a['confirmacion'], 'auto' ); ?>> Quedan confirmadas al tiro</label><br>
					<label><input type="radio" name="<?php echo esc_attr( $n ); ?>[confirmacion]" value="manual" <?php checked( $a['confirmacion'], 'manual' ); ?>> Quedan por confirmar (las confirmas tú en Citas)</label>
				</td></tr>
				<tr><th scope="row"><label for="pa-mail">Avisarme a</label></th><td><input id="pa-mail" type="email" class="regular-text" name="<?php echo esc_attr( $n ); ?>[correo]" value="<?php echo esc_attr( $a['correo'] ); ?>"></td></tr>
				<tr><th scope="row"><label for="pa-wa">WhatsApp</label></th><td><input id="pa-wa" class="regular-text" name="<?php echo esc_attr( $n ); ?>[whatsapp]" value="<?php echo esc_attr( $a['whatsapp'] ); ?>" placeholder="56912345678"><p class="description">Con código de país, sin + ni espacios.</p></td></tr>
				<tr><th scope="row"><label for="pa-dir">Dirección de la consulta</label></th><td><input id="pa-dir" class="large-text" name="<?php echo esc_attr( $n ); ?>[direccion]" value="<?php echo esc_attr( $a['direccion'] ); ?>"></td></tr>
				<tr><th scope="row"><label for="pa-onl">Indicaciones para online</label></th><td><input id="pa-onl" class="large-text" name="<?php echo esc_attr( $n ); ?>[online]" value="<?php echo esc_attr( $a['online'] ); ?>"></td></tr>
				<tr><th scope="row"><label for="pa-nota">Nota en el correo</label></th><td><textarea id="pa-nota" rows="3" class="large-text" name="<?php echo esc_attr( $n ); ?>[nota]" placeholder="Por ejemplo: política de cancelación, cómo pagar, boleta para reembolso."><?php echo esc_textarea( $a['nota'] ); ?></textarea></td></tr>
			</table>
			<?php submit_button( 'Guardar' ); ?>
		</form>
	</div>
	<?php
}

// Sin la etiqueta "Privado" junto al nombre (todas las citas son privadas).
add_filter(
	'display_post_states',
	function ( $estados, $post ) {
		return 'pragui_cita' === $post->post_type ? array() : $estados;
	},
	10,
	2
);
