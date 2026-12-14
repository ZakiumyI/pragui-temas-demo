<?php
/**
 * Bloque "Camino". Sin 3D (o con movimiento reducido) se ve como una lista de pasos normal.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a     = $attributes;
$pasos = array_values( array_filter( (array) $a['pasos'], fn( $p ) => ! empty( $p['titulo'] ) ) );
$extra = array( 'class' => 'pragui-camino' );
if ( $a['ancla'] ) {
	$extra['id'] = sanitize_title( $a['ancla'] );
}
$env = get_block_wrapper_attributes( $extra );
?>
<section <?php echo $env; // phpcs:ignore ?>>
	<div class="pragui-camino__fijo">
		<div class="pragui-camino__lienzo" aria-hidden="true"></div>
		<div class="pragui-camino__capa">
			<div class="pragui-camino__intro">
				<h2 class="wp-block-heading"><?php echo esc_html( $a['titulo'] ); ?></h2>
				<?php if ( $a['bajada'] ) : ?>
					<p><?php echo esc_html( $a['bajada'] ); ?></p>
				<?php endif; ?>
				<p class="pragui-camino__seguir" aria-hidden="true">Baja para recorrerlo</p>
			</div>
			<ol class="pragui-camino__pasos">
				<?php foreach ( $pasos as $i => $p ) : ?>
					<li class="pragui-camino__paso">
						<span class="pragui-camino__num"><?php echo (int) $i + 1; ?> de <?php echo count( $pasos ); ?></span>
						<h3><?php echo esc_html( $p['titulo'] ); ?></h3>
						<p><?php echo esc_html( $p['texto'] ?? '' ); ?></p>
						<?php if ( count( $pasos ) - 1 === $i && $a['ctaTexto'] ) : ?>
							<div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $a['ctaEnlace'] ); ?>"><?php echo esc_html( $a['ctaTexto'] ); ?></a></div></div>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ol>
		</div>
	</div>
</section>
