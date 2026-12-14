<?php
/**
 * Bloque "Propiedades: mapa y lista". La lista sale del servidor (funciona sin JavaScript);
 * el mapa y los filtros los arma build/propiedades.js.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a        = $attributes;
$ajustes  = pragui_prop_ajustes();
$disp     = pragui_prop_lista();
$vendidas = ! empty( $a['mostrarVendidas'] ) ? pragui_prop_lista( array( 'vendida' ) ) : array();
$titulo   = $a['titulo'] ? $a['titulo'] : 'Propiedades disponibles' . ( $ajustes['zona'] ? ' en ' . $ajustes['zona'] : '' );
$nivel    = in_array( (int) $a['nivel'], array( 1, 2 ), true ) ? (int) $a['nivel'] : 1;
$tipos    = array_unique( array_column( $disp, 'tipo' ) );
$precios  = array_filter( array_column( $disp, 'precio' ) );
sort( $precios );
$tope = $precios ? ceil( $precios[ (int) floor( count( $precios ) / 2 ) ] / 500 ) * 500 : 0;

$config = pragui_prop_config_js(
	array(
		'propiedades' => array_map( fn( $d ) => array_intersect_key( $d, array_flip( array( 'id', 'titulo', 'enlace', 'precioTexto', 'lat', 'lng', 'estado', 'foto', 'resumen', 'comuna' ) ) ), $disp ),
		'vendidas'    => array_map( fn( $d ) => array( 'lat' => $d['lat'], 'lng' => $d['lng'] ), $vendidas ),
	)
);
$env = get_block_wrapper_attributes( array( 'class' => 'prop-mapa', 'id' => 'disponibles' ) );
?>
<section <?php echo $env; // phpcs:ignore ?> data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
	<div class="prop-mapa__lista">
		<?php printf( '<h%1$d class="prop-mapa__titulo">%2$s</h%1$d>', $nivel, esc_html( $titulo ) ); ?>
		<p class="prop-mapa__bajada"><?php echo esc_html( $a['bajada'] ? $a['bajada'] : sprintf( '%d %s revisadas por mí. Agenda una visita desde la ficha.', count( $disp ), 1 === count( $disp ) ? 'propiedad' : 'propiedades' ) ); ?></p>
		<?php if ( count( $disp ) > 2 ) : ?>
			<div class="prop-filtros" role="group" aria-label="Filtrar propiedades">
				<button type="button" class="prop-filtro" aria-pressed="true" data-filtro="todas">Todas</button>
				<?php if ( count( $tipos ) > 1 ) : ?>
					<?php foreach ( $tipos as $t ) : ?>
						<button type="button" class="prop-filtro" aria-pressed="false" data-filtro="tipo:<?php echo esc_attr( $t ); ?>"><?php echo esc_html( PRAGUI_PROP_TIPOS[ $t ] ?? $t ); ?>s</button>
					<?php endforeach; ?>
				<?php endif; ?>
				<button type="button" class="prop-filtro" aria-pressed="false" data-filtro="dorm:3">3 o más dormitorios</button>
				<?php if ( $tope ) : ?>
					<button type="button" class="prop-filtro" aria-pressed="false" data-filtro="hasta:<?php echo esc_attr( $tope ); ?>">Hasta <?php echo esc_html( pragui_prop_uf( $tope ) ); ?></button>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<div class="prop-mapa__tarjetas">
			<?php
			foreach ( $disp as $d ) {
				echo pragui_prop_tarjeta( $d ); // phpcs:ignore
			}
			?>
			<p class="prop-mapa__vacio" hidden>No hay propiedades con ese filtro. <button type="button" class="prop-filtro-limpiar">Ver todas</button></p>
		</div>
		<?php if ( ! $disp ) : ?>
			<p class="prop-mapa__vacio">Por ahora no hay propiedades disponibles. Escríbeme y te aviso cuando llegue una.</p>
		<?php endif; ?>
	</div>
	<div class="prop-mapa__mapa">
		<div class="prop-mapa__lienzo" role="region" aria-label="Mapa de las propiedades"></div>
		<?php if ( $vendidas ) : ?>
			<p class="prop-mapa__leyenda"><span aria-hidden="true"></span><?php printf( '%d propiedades vendidas por mí en la zona', count( $vendidas ) ); ?></p>
		<?php endif; ?>
	</div>
</section>
