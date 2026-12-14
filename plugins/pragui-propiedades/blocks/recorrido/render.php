<?php
/**
 * Bloque premium "Propiedades: recorrido 3D". Cada propiedad disponible es un tramo: al bajar,
 * la cámara vuela hasta ella y aparece su ficha. Sin 3D se ve como una lista de tarjetas grandes.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a       = $attributes;
$ajustes = pragui_prop_ajustes();
$disp    = array_values( array_filter( pragui_prop_lista(), fn( $d ) => $d['lat'] && $d['lng'] ) );
if ( ! $disp ) {
	echo '<p class="prop-aviso">El recorrido necesita al menos una propiedad disponible con ubicación.</p>';
	return;
}
$vendidas = pragui_prop_lista( array( 'vendida' ) );
$titulo   = $a['titulo'] ? $a['titulo'] : 'Recorre las propiedades disponibles' . ( $ajustes['zona'] ? ' en ' . $ajustes['zona'] : '' );
$config   = pragui_prop_config_js(
	array(
		'propiedades' => array_map( fn( $d ) => array_intersect_key( $d, array_flip( array( 'id', 'titulo', 'enlace', 'precioTexto', 'lat', 'lng', 'estado' ) ) ), $disp ),
		'vendidas'    => array_map( fn( $d ) => array( 'lat' => $d['lat'], 'lng' => $d['lng'] ), $vendidas ),
	)
);
$env = get_block_wrapper_attributes( array( 'class' => 'prop-recorrido' ) );
?>
<section <?php echo $env; // phpcs:ignore ?> data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
	<div class="prop-recorrido__fondo" aria-hidden="true"><div class="prop-recorrido__lienzo"></div></div>
	<div class="prop-recorrido__tramos">
		<div class="prop-tramo prop-tramo--inicio">
			<div class="prop-tramo__panel">
				<h1><?php echo esc_html( $titulo ); ?></h1>
				<p><?php echo esc_html( $a['bajada'] ? $a['bajada'] : sprintf( '%d propiedades disponibles y %d vendidas en la zona. Baja para recorrerlas.', count( $disp ), count( $vendidas ) ) ); ?></p>
				<p class="prop-tramo__seguir" aria-hidden="true">Baja para empezar</p>
			</div>
		</div>
		<?php foreach ( $disp as $i => $d ) : ?>
			<div class="prop-tramo<?php echo $i % 2 ? ' prop-tramo--derecha' : ''; ?>" data-indice="<?php echo (int) $i; ?>">
				<article class="prop-tramo__panel prop-tramo__ficha">
					<?php if ( $d['foto'] ) : ?>
						<img src="<?php echo esc_url( $d['foto'] ); ?>" alt="" loading="lazy">
					<?php endif; ?>
					<div class="prop-tramo__info">
						<p class="prop-tramo__num"><?php echo (int) $i + 1; ?> de <?php echo count( $disp ); ?><?php echo $d['comuna'] ? ' · ' . esc_html( $d['comuna'] ) : ''; ?></p>
						<h2><?php echo esc_html( $d['titulo'] ); ?></h2>
						<p class="prop-tramo__precio"><?php echo esc_html( $d['precioTexto'] ); ?><?php echo 'reservada' === $d['estado'] ? ' <span class="prop-etiqueta prop-etiqueta--reservada">Reservada</span>' : ''; // phpcs:ignore ?></p>
						<p><?php echo esc_html( $d['resumen'] ); ?></p>
						<a class="prop-boton" href="<?php echo esc_url( $d['enlace'] ); ?>">Ver fotos y agendar visita</a>
					</div>
				</article>
			</div>
		<?php endforeach; ?>
		<div class="prop-tramo prop-tramo--cierre">
			<div class="prop-tramo__panel">
				<h2><?php echo esc_html( $a['cierre'] ); ?></h2>
				<a class="prop-boton" href="#vender">Tasar mi propiedad</a>
			</div>
		</div>
	</div>
</section>
