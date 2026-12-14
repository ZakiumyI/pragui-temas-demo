<?php
/**
 * Bloque "Próxima hora disponible": se calcula en el servidor, sin JavaScript.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$proxima = pragui_agenda_proxima();
$env     = get_block_wrapper_attributes( array( 'class' => 'pragui-proxima' ) );
?>
<a <?php echo $env; // phpcs:ignore ?> href="<?php echo esc_url( $attributes['enlace'] ); ?>">
	<span class="pragui-proxima__punto" aria-hidden="true"></span>
	<span class="pragui-proxima__etiqueta"><?php echo esc_html( $attributes['etiqueta'] ); ?></span>
	<strong class="pragui-proxima__cuando"><?php echo $proxima ? esc_html( ucfirst( pragui_agenda_fecha_texto( $proxima ) ) ) : 'Escríbeme para coordinar'; ?></strong>
</a>
