<?php
/**
 * Bloque "Propiedades: tarjetas" (sin mapa).
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a     = $attributes;
$lista = 'vendidas' === $a['estado'] ? pragui_prop_lista( array( 'vendida' ), (int) $a['maximo'] ) : pragui_prop_lista( array( 'disponible', 'reservada' ), (int) $a['maximo'] );
$env   = get_block_wrapper_attributes( array( 'class' => 'prop-grilla prop-grilla--' . $a['estado'] ) );
?>
<div <?php echo $env; // phpcs:ignore ?>>
	<?php if ( $lista ) : ?>
		<div class="prop-mapa__tarjetas">
			<?php
			foreach ( $lista as $d ) {
				echo pragui_prop_tarjeta( $d ); // phpcs:ignore
			}
			?>
		</div>
	<?php else : ?>
		<p class="prop-mapa__vacio"><?php echo esc_html( $a['vacio'] ); ?></p>
	<?php endif; ?>
</div>
