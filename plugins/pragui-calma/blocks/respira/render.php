<?php
/**
 * Bloque "Respira conmigo". La burbuja 3D y la guía las arma build/calma.js.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a      = $attributes;
$config = array(
	'ritmo'  => in_array( $a['ritmo'], array( '4-4-6', '4-7-8', 'caja' ), true ) ? $a['ritmo'] : '4-4-6',
	'ciclos' => max( 1, min( 10, (int) $a['ciclos'] ) ),
);
$env    = get_block_wrapper_attributes( array( 'class' => 'pragui-respira hero' ) );
?>
<section <?php echo $env; // phpcs:ignore ?> data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
	<div class="pragui-respira__interior">
		<div class="pragui-respira__texto">
			<?php if ( $a['dato'] ) : ?>
				<p class="hero-dato"><?php echo esc_html( $a['dato'] ); ?></p>
			<?php endif; ?>
			<h1 class="wp-block-heading"><?php echo esc_html( $a['titulo'] ); ?></h1>
			<?php if ( $a['bajada'] ) : ?>
				<p class="has-large-font-size"><?php echo esc_html( $a['bajada'] ); ?></p>
			<?php endif; ?>
			<div class="wp-block-buttons">
				<?php if ( $a['boton1Texto'] ) : ?>
					<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $a['boton1Enlace'] ); ?>"><?php echo esc_html( $a['boton1Texto'] ); ?></a></div>
				<?php endif; ?>
				<?php if ( $a['boton2Texto'] ) : ?>
					<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $a['boton2Enlace'] ); ?>"><?php echo esc_html( $a['boton2Texto'] ); ?></a></div>
				<?php endif; ?>
			</div>
			<?php
			if ( ! empty( $a['mostrarProxima'] ) && WP_Block_Type_Registry::get_instance()->is_registered( 'pragui/proxima-hora' ) ) {
				echo do_blocks( '<!-- wp:pragui/proxima-hora /-->' ); // phpcs:ignore
			}
			?>
		</div>
		<div class="pragui-respira__escena">
			<div class="pragui-respira__lienzo" aria-hidden="true"></div>
			<div class="pragui-respira__circulo" aria-hidden="true"></div>
			<svg class="pragui-respira__anillo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="1"></circle><circle cx="50" cy="50" r="48" pathLength="1"></circle></svg>
			<div class="pragui-respira__guia">
				<p class="pragui-respira__fase" aria-live="polite"></p>
				<p class="pragui-respira__cuenta" aria-hidden="true"></p>
			</div>
			<div class="pragui-respira__acciones">
				<button type="button" class="pragui-respira__empezar" aria-pressed="false"><?php echo esc_html( $a['textoRespira'] ); ?></button>
				<div class="pragui-respira__final" hidden>
					<p><?php echo esc_html( $a['textoFinal'] ); ?></p>
					<?php if ( $a['botonFinal'] ) : ?>
						<a href="<?php echo esc_url( $a['enlaceFinal'] ); ?>"><?php echo esc_html( $a['botonFinal'] ); ?></a>
					<?php endif; ?>
				</div>
			</div>
		</div>
	</div>
</section>
