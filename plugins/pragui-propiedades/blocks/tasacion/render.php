<?php
/**
 * Bloque "Tasar mi propiedad".
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a      = $attributes;
$puntos = array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n/', (string) $a['puntos'] ) ) );
$config = pragui_prop_config_js();
$env    = get_block_wrapper_attributes( array( 'class' => 'prop-tasacion', 'id' => 'vender' ) );
?>
<section <?php echo $env; // phpcs:ignore ?>>
	<div class="prop-tasacion__interior">
		<div class="prop-tasacion__texto">
			<h2><?php echo esc_html( $a['titulo'] ); ?></h2>
			<p class="prop-tasacion__bajada"><?php echo esc_html( $a['bajada'] ); ?></p>
			<?php if ( $puntos ) : ?>
				<ul class="prop-tasacion__puntos">
					<?php foreach ( $puntos as $p ) : ?>
						<li><?php echo esc_html( $p ); ?></li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
		</div>
		<form class="prop-form" data-tipo="tasacion" data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>" novalidate>
			<div class="prop-form__fila">
				<label class="prop-campo"><span>Comuna</span><input name="comuna" required></label>
				<label class="prop-campo"><span>Tipo</span><select name="tipo_prop"><?php foreach ( PRAGUI_PROP_TIPOS as $t ) : ?><option><?php echo esc_html( $t ); ?></option><?php endforeach; ?></select></label>
			</div>
			<div class="prop-form__fila">
				<label class="prop-campo"><span>Dirección <small>(opcional)</small></span><input name="direccion" autocomplete="street-address"></label>
				<label class="prop-campo"><span>Superficie aprox. <small>(opcional)</small></span><input name="m2" inputmode="numeric" placeholder="120 m²"></label>
			</div>
			<label class="prop-campo"><span>Nombre</span><input name="nombre" autocomplete="name" required></label>
			<div class="prop-form__fila">
				<label class="prop-campo"><span>Teléfono</span><input name="telefono" type="tel" autocomplete="tel" placeholder="+56 9 1234 5678"></label>
				<label class="prop-campo"><span>Correo <small>(opcional)</small></span><input name="correo" type="email" autocomplete="email"></label>
			</div>
			<label class="prop-trampa" aria-hidden="true">Web <input name="web" tabindex="-1" autocomplete="off"></label>
			<p class="prop-form__error" role="alert" hidden></p>
			<button type="submit" class="prop-boton">Pedir tasación</button>
			<p class="prop-form__listo" hidden tabindex="-1">Listo, recibí tus datos. Te contacto pronto para coordinar la visita.</p>
		</form>
	</div>
</section>
