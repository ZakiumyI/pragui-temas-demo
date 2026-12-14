<?php
/**
 * Bloque "Agenda de horas". La parte interactiva (días y horas) la arma view.js.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a         = $attributes;
$ajustes   = pragui_agenda_ajustes();
$servicios = pragui_agenda_servicios();

// Recordar en qué página está la agenda (los enlaces de los correos llevan aquí).
if ( is_singular() && ! is_admin() && get_permalink() && get_option( 'pragui_agenda_pagina' ) !== get_permalink() ) {
	update_option( 'pragui_agenda_pagina', get_permalink(), false );
}

$wa  = $ajustes['whatsapp'] ? 'https://wa.me/' . $ajustes['whatsapp'] : '';
$env = get_block_wrapper_attributes( array( 'class' => 'pragui-agenda', 'id' => 'agendar' ) );

/* ---------- El paciente llega desde el enlace de su correo ---------- */
$cita = pragui_agenda_cita_del_enlace();
if ( $cita ) :
	$pasada = (int) $cita['inicio'] < time();
	?>
	<section <?php echo $env; // phpcs:ignore ?>>
		<div class="pragui-agenda__tu-hora">
			<?php if ( 'cancelada' === $cita['estado'] ) : ?>
				<h3>Tu hora quedó cancelada</h3>
				<p>La hora del <?php echo esc_html( pragui_agenda_fecha_texto( $cita['fecha'] ) ); ?> ya está libre para otra persona. Si quieres otra, puedes reservarla cuando quieras.</p>
				<p><a class="pragui-agenda__boton" href="<?php echo esc_url( strtok( pragui_agenda_enlace_cita( $cita ), '?' ) ); ?>#agendar">Reservar otra hora</a></p>
			<?php else : ?>
				<h3>Tu hora</h3>
				<p class="pragui-agenda__cuando"><?php echo esc_html( ucfirst( pragui_agenda_fecha_texto( $cita['fecha'] ) ) ); ?></p>
				<p><?php echo esc_html( $cita['servicio'] . ' · ' . ( 'online' === $cita['modalidad'] ? 'online' : 'presencial' ) . ' · ' . PRAGUI_AGENDA_ESTADOS[ $cita['estado'] ] ); ?></p>
				<?php if ( ! $pasada ) : ?>
					<form method="post" class="pragui-agenda__cancelar">
						<input type="hidden" name="pragui_cancelar" value="1">
						<button type="submit" class="pragui-agenda__boton pragui-agenda__boton--borde">Cancelar esta hora</button>
						<?php if ( $wa ) : ?>
							<a href="<?php echo esc_url( $wa . '?text=' . rawurlencode( 'Hola, quiero cambiar mi hora del ' . pragui_agenda_fecha_texto( $cita['fecha'] ) ) ); ?>" target="_blank" rel="noopener">Prefiero cambiarla por WhatsApp</a>
						<?php endif; ?>
					</form>
				<?php endif; ?>
			<?php endif; ?>
		</div>
	</section>
	<?php
	return;
endif;

/* ---------- Agenda ---------- */
$config = array(
	'api'       => esc_url_raw( rest_url( 'pragui-agenda/v1/' ) ),
	'servicios' => array_map(
		function ( $s ) {
			return array(
				'id'          => $s['id'],
				'nombre'      => $s['nombre'],
				'minutos'     => $s['minutos'],
				'precio'      => pragui_agenda_precio( $s['precio'] ),
				'modalidades' => $s['modalidades'],
			);
		},
		$servicios
	),
	'dias'      => $servicios ? pragui_agenda_disponibles( $servicios[0], 14 ) : array(),
	'maxDias'   => (int) $ajustes['dias'],
	'whatsapp'  => $wa,
	'direccion' => $ajustes['direccion'],
	'sitio'     => get_bloginfo( 'name' ),
);
?>
<section <?php echo $env; // phpcs:ignore ?> data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
	<?php if ( ! $servicios ) : ?>
		<p class="pragui-agenda__aviso">Faltan los servicios: agrégalos en Citas → Horario y servicios.</p>
	<?php else : ?>
	<form class="pragui-agenda__form" novalidate>
		<div class="pragui-agenda__eleccion">
			<fieldset class="pragui-agenda__paso">
				<legend>Tipo de atención</legend>
				<div class="pragui-agenda__servicios">
					<?php foreach ( $servicios as $i => $s ) : ?>
						<label class="pragui-agenda__servicio">
							<input type="radio" name="servicio" value="<?php echo (int) $s['id']; ?>" <?php checked( 0, $i ); ?>>
							<span class="pragui-agenda__servicio-nombre"><?php echo esc_html( $s['nombre'] ); ?></span>
							<span class="pragui-agenda__servicio-datos"><?php echo esc_html( $s['minutos'] . ' min' . ( $s['precio'] ? ' · ' . pragui_agenda_precio( $s['precio'] ) : '' ) ); ?></span>
							<?php if ( $s['descripcion'] ) : ?>
								<span class="pragui-agenda__servicio-desc"><?php echo esc_html( $s['descripcion'] ); ?></span>
							<?php endif; ?>
						</label>
					<?php endforeach; ?>
				</div>
				<div class="pragui-agenda__modalidad" role="radiogroup" aria-label="Modalidad">
					<label><input type="radio" name="modalidad" value="presencial" checked> Presencial</label>
					<label><input type="radio" name="modalidad" value="online"> Online</label>
				</div>
			</fieldset>

			<fieldset class="pragui-agenda__paso">
				<legend>Día y hora</legend>
				<div class="pragui-agenda__dias-marco">
					<div class="pragui-agenda__dias" role="listbox" aria-label="Días"></div>
					<button type="button" class="pragui-agenda__mas" hidden>Ver más días</button>
				</div>
				<div class="pragui-agenda__horas" aria-live="polite"></div>
				<noscript><p>Para ver las horas libres necesitas JavaScript. <?php if ( $wa ) : ?><a href="<?php echo esc_url( $wa ); ?>">También puedes pedir hora por WhatsApp.</a><?php endif; ?></p></noscript>
			</fieldset>
		</div>

		<div class="pragui-agenda__datos">
			<p class="pragui-agenda__resumen" aria-live="polite">Elige un día y una hora.</p>
			<label class="pragui-agenda__campo"><span>Nombre</span><input name="nombre" autocomplete="name" required></label>
			<label class="pragui-agenda__campo"><span>Correo</span><input name="correo" type="email" autocomplete="email" required></label>
			<label class="pragui-agenda__campo"><span>Teléfono</span><input name="telefono" type="tel" autocomplete="tel" placeholder="+56 9 1234 5678" required></label>
			<?php if ( ! empty( $a['pedirMotivo'] ) ) : ?>
				<label class="pragui-agenda__campo"><span><?php echo esc_html( $a['textoMotivo'] ); ?></span><textarea name="motivo" rows="3" maxlength="600"></textarea></label>
			<?php endif; ?>
			<label class="pragui-agenda__trampa" aria-hidden="true">Sitio web <input name="web" tabindex="-1" autocomplete="off"></label>
			<label class="pragui-agenda__acepto"><input type="checkbox" name="acepto" value="1" required> <span><?php echo esc_html( $a['textoPrivacidad'] ); ?></span></label>
			<p class="pragui-agenda__error" role="alert" hidden></p>
			<button type="submit" class="pragui-agenda__boton" disabled><?php echo esc_html( $a['textoBoton'] ); ?></button>
			<?php if ( $wa ) : ?>
				<p class="pragui-agenda__alternativa">¿Dudas antes de reservar? <a href="<?php echo esc_url( $wa ); ?>" target="_blank" rel="noopener">Escríbeme por WhatsApp</a></p>
			<?php endif; ?>
		</div>
	</form>
	<div class="pragui-agenda__listo" hidden tabindex="-1">
		<h3>Tu hora quedó reservada</h3>
		<p class="pragui-agenda__cuando"></p>
		<p class="pragui-agenda__detalle"></p>
		<p class="pragui-agenda__correo"></p>
		<div class="pragui-agenda__acciones">
			<a class="pragui-agenda__boton pragui-agenda__ics" href="#" download="hora.ics">Agregar a mi calendario</a>
			<?php if ( $wa ) : ?>
				<a class="pragui-agenda__boton pragui-agenda__boton--borde pragui-agenda__wa" href="<?php echo esc_url( $wa ); ?>" target="_blank" rel="noopener">Avisar por WhatsApp</a>
			<?php endif; ?>
		</div>
	</div>
	<?php endif; ?>
</section>
