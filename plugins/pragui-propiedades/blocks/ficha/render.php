<?php
/**
 * Bloque "Ficha de propiedad": fotos, datos, descripción, ubicación aproximada y "Agendar una visita".
 *
 * @var array    $attributes
 * @var WP_Block $block
 */

defined( 'ABSPATH' ) || exit;

$id = ! empty( $block->context['postId'] ) ? (int) $block->context['postId'] : get_the_ID();
if ( ! $id || 'propiedad' !== get_post_type( $id ) ) {
	echo '<p class="prop-aviso">Aquí va la ficha de la propiedad (se ve al abrir una propiedad).</p>';
	return;
}
$d       = pragui_prop_datos( $id );
$ajustes = pragui_prop_ajustes();
$vendida = 'vendida' === $d['estado'];
$config  = pragui_prop_config_js(
	array(
		'propiedades' => array( array_intersect_key( $d, array_flip( array( 'id', 'titulo', 'enlace', 'precioTexto', 'lat', 'lng', 'estado' ) ) ) ),
		'vendidas'    => array(),
		'fija'        => true,
	)
);
$wa_texto = 'Hola, me interesa la propiedad «' . $d['titulo'] . '»' . ( $d['precioTexto'] ? ' (' . $d['precioTexto'] . ')' : '' ) . ': ' . $d['enlace'];
$wa       = $ajustes['whatsapp'] ? 'https://wa.me/' . preg_replace( '/\D/', '', $ajustes['whatsapp'] ) . '?text=' . rawurlencode( $wa_texto ) : '';
$archivo  = get_post_type_archive_link( 'propiedad' );
$datos    = array_filter(
	array(
		'Dormitorios' => $d['dormitorios'],
		'Baños'       => $d['banos'],
		'Construidos' => $d['m2'] ? $d['m2'] . ' m²' : '',
		'Terreno'     => $d['m2Terreno'] ? $d['m2Terreno'] . ' m²' : '',
		'Tipo'        => $d['tipoTexto'],
		'Comuna'      => $d['comuna'],
		'Sector'      => $d['sector'],
	)
);
$otras = array_slice( array_filter( pragui_prop_lista(), fn( $o ) => $o['id'] !== $id ), 0, 3 );
$env   = get_block_wrapper_attributes( array( 'class' => 'prop-ficha' ) );
?>
<article <?php echo $env; // phpcs:ignore ?>>
	<p class="prop-ficha__volver"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">← Todas las propiedades</a></p>
	<header class="prop-ficha__cabeza">
		<div>
			<h1><?php echo esc_html( $d['titulo'] ); ?></h1>
			<p><?php echo esc_html( trim( $d['lugar'] . ' · ' . $d['resumen'], ' ·' ) ); ?></p>
		</div>
		<p class="prop-ficha__precio">
			<?php if ( $vendida ) : ?>
				<span class="prop-sello">Vendida<?php echo $d['diasVenta'] ? esc_html( ' en ' . $d['diasVenta'] . ' días' ) : ''; ?></span>
			<?php else : ?>
				<?php echo esc_html( $d['precioTexto'] ? $d['precioTexto'] : 'Precio a consultar' ); ?>
				<?php if ( 'reservada' === $d['estado'] ) : ?><span class="prop-etiqueta prop-etiqueta--reservada">Reservada</span><?php endif; ?>
			<?php endif; ?>
		</p>
	</header>

	<?php if ( $d['fotos'] ) : ?>
		<div class="prop-galeria" data-total="<?php echo count( $d['fotos'] ); ?>">
			<?php foreach ( $d['fotos'] as $i => $f ) : ?>
				<a class="prop-galeria__foto" href="<?php echo esc_url( $f ); ?>" target="_blank" rel="noopener"><img src="<?php echo esc_url( $f ); ?>" alt="<?php echo esc_attr( sprintf( 'Foto %d de %s', $i + 1, $d['titulo'] ) ); ?>" <?php echo $i ? 'loading="lazy"' : ''; ?>></a>
			<?php endforeach; ?>
			<?php if ( count( $d['fotos'] ) > 3 ) : ?>
				<button type="button" class="prop-galeria__todas">Ver las <?php echo count( $d['fotos'] ); ?> fotos</button>
			<?php endif; ?>
		</div>
	<?php endif; ?>

	<div class="prop-ficha__cuerpo">
		<div class="prop-ficha__detalle">
			<dl class="prop-datos">
				<?php foreach ( $datos as $k => $v ) : ?>
					<div><dt><?php echo esc_html( $k ); ?></dt><dd><?php echo esc_html( $v ); ?></dd></div>
				<?php endforeach; ?>
			</dl>
			<?php if ( $d['caracteristicas'] ) : ?>
				<ul class="prop-caracteristicas">
					<?php foreach ( $d['caracteristicas'] as $c ) : ?>
						<li><?php echo esc_html( $c ); ?></li>
					<?php endforeach; ?>
				</ul>
			<?php endif; ?>
			<div class="prop-ficha__descripcion"><?php echo apply_filters( 'the_content', get_post_field( 'post_content', $id ) ); // phpcs:ignore ?></div>
			<?php if ( $d['lat'] ) : ?>
				<h2>Ubicación</h2>
				<div class="prop-mapa prop-mapa--ficha" data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>"><div class="prop-mapa__mapa"><div class="prop-mapa__lienzo" role="region" aria-label="Mapa de la ubicación"></div></div></div>
				<p class="prop-nota">La ubicación es aproximada. La dirección exacta te la doy al coordinar la visita.</p>
			<?php endif; ?>
		</div>

		<aside class="prop-ficha__contacto">
			<?php if ( $vendida ) : ?>
				<h2>Esta propiedad ya se vendió</h2>
				<p>¿Tienes una parecida y quieres venderla? Te ayudo a encontrar a su comprador.</p>
				<a class="prop-boton" href="<?php echo esc_url( home_url( '/#vender' ) ); ?>">Tasar mi propiedad</a>
			<?php else : ?>
				<h2>Agendar una visita</h2>
				<form class="prop-form" data-tipo="visita" data-propiedad="<?php echo (int) $id; ?>" data-config="<?php echo esc_attr( wp_json_encode( pragui_prop_config_js() ) ); ?>" novalidate>
					<label class="prop-campo"><span>Nombre</span><input name="nombre" autocomplete="name" required></label>
					<label class="prop-campo"><span>Teléfono</span><input name="telefono" type="tel" autocomplete="tel" placeholder="+56 9 1234 5678"></label>
					<label class="prop-campo"><span>Correo <small>(opcional)</small></span><input name="correo" type="email" autocomplete="email"></label>
					<label class="prop-campo"><span>¿Cuándo te acomoda?</span><select name="cuando"><option>Esta semana, en la mañana</option><option>Esta semana, en la tarde</option><option>El fin de semana</option><option>Me da lo mismo, coordinemos</option></select></label>
					<label class="prop-trampa" aria-hidden="true">Web <input name="web" tabindex="-1" autocomplete="off"></label>
					<p class="prop-form__error" role="alert" hidden></p>
					<button type="submit" class="prop-boton">Quiero visitarla</button>
					<p class="prop-form__listo" hidden tabindex="-1">Listo, te contacto pronto para coordinar el día de la visita.</p>
				</form>
				<?php if ( $wa ) : ?>
					<a class="prop-boton prop-boton--borde" href="<?php echo esc_url( $wa ); ?>" target="_blank" rel="noopener">Consultar por WhatsApp</a>
				<?php endif; ?>
			<?php endif; ?>
		</aside>
	</div>

	<?php if ( $otras ) : ?>
		<section class="prop-ficha__otras">
			<h2>Otras propiedades disponibles</h2>
			<div class="prop-mapa__tarjetas">
				<?php
				foreach ( $otras as $o ) {
					echo pragui_prop_tarjeta( $o ); // phpcs:ignore
				}
				?>
			</div>
		</section>
	<?php endif; ?>
</article>
