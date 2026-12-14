<?php
/**
 * Vitrina: un hero a pantalla completa por producto.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'wc_get_products' ) ) {
	return;
}

$a     = $attributes;
$args  = array( 'status' => 'publish', 'limit' => max( 1, min( 12, (int) $a['maximo'] ) ), 'orderby' => 'menu_order', 'order' => 'ASC' );
if ( 'elegidos' === $a['origen'] && $a['ids'] ) {
	$args['include'] = array_map( 'absint', explode( ',', $a['ids'] ) );
	$args['orderby'] = 'include';
} else {
	$args['featured'] = true;
}
$productos = wc_get_products( $args );
if ( ! $productos ) {
	if ( is_user_logged_in() ) {
		echo '<p style="padding:2rem;text-align:center">La vitrina muestra los productos destacados. Marca alguno con la estrella en Productos.</p>';
	}
	return;
}

$wa       = function_exists( 'pragui_wa_numero' ) ? pragui_wa_numero() : '';
$total    = count( $productos );
$config   = array(
	'modelViewer' => plugins_url( 'vendor/model-viewer.min.js', __FILE__ ),
	'nonce'       => wp_create_nonce( 'wc_store_api' ),
	'api'         => rest_url( 'wc/store/v1/cart/add-item' ),
	'carrito'     => wc_get_cart_url(),
	'wa'          => $wa,
);
$envoltorio = get_block_wrapper_attributes( array( 'class' => 'pragui-vitrina' ) );
?>
<div <?php echo $envoltorio; // phpcs:ignore ?> data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
	<?php
	foreach ( $productos as $i => $producto ) :
		$d       = pragui_vitrina_datos_producto( $producto );
		$c0      = $d['colores'][0];
		$palabras = preg_split( '/\s+/', trim( $d['nombre'] ) );
		$gigante = end( $palabras );
		$id_h    = 'vitrina-' . $d['id'];
		?>
		<section class="vitrina-hero" id="<?php echo esc_attr( $id_h ); ?>" style="--fondo:<?php echo esc_attr( $c0['fondo'] ); ?>;--texto:<?php echo esc_attr( $c0['texto'] ); ?>" data-producto="<?php echo esc_attr( wp_json_encode( $d ) ); ?>" aria-label="<?php echo esc_attr( $d['nombre'] ); ?>">
			<div class="vitrina-hero__escena">
				<p class="vitrina-hero__gigante" aria-hidden="true"><?php
				foreach ( preg_split( '//u', $gigante, -1, PREG_SPLIT_NO_EMPTY ) as $k => $letra ) {
					printf( '<span style="--i:%d">%s</span>', (int) $k, esc_html( $letra ) );
				}
				?></p>
				<div class="vitrina-hero__modelo">
					<img class="vitrina-hero__foto" src="<?php echo esc_url( $c0['foto'] ); ?>" alt="<?php echo esc_attr( $d['nombre'] . ( $c0['nombre'] ? ', ' . strtolower( $c0['nombre'] ) : '' ) ); ?>" loading="<?php echo 0 === $i ? 'eager' : 'lazy'; ?>">
				</div>
				<?php if ( $d['glb'] ) : ?>
					<p class="vitrina-hero__giro">Arrastra para girarlo</p>
				<?php endif; ?>
			</div>

			<div class="vitrina-hero__info">
				<?php if ( $d['categoria'] ) : ?>
					<p class="vitrina-hero__categoria"><?php echo esc_html( $d['categoria'] ); ?></p>
				<?php endif; ?>
				<h2 class="vitrina-hero__nombre"><?php echo esc_html( $d['nombre'] ); ?></h2>
				<div class="vitrina-hero__precio"><?php echo wp_kses_post( $d['precio'] ); ?></div>
				<?php if ( $d['resumen'] ) : ?>
					<p class="vitrina-hero__resumen"><?php echo esc_html( $d['resumen'] ); ?></p>
				<?php endif; ?>

				<?php if ( count( $d['colores'] ) > 1 || $c0['nombre'] ) : ?>
					<fieldset class="vitrina-hero__opciones vitrina-hero__colores">
						<legend>Color: <span class="vitrina-hero__elegido"><?php echo esc_html( $c0['nombre'] ); ?></span></legend>
						<?php foreach ( $d['colores'] as $k => $c ) : ?>
							<button type="button" class="vitrina-hero__color" data-color="<?php echo esc_attr( $k ); ?>" aria-pressed="<?php echo 0 === $k ? 'true' : 'false'; ?>" aria-label="<?php echo esc_attr( $c['nombre'] ); ?>" style="--muestra:<?php echo esc_attr( $c['muestra'] ); ?>"></button>
						<?php endforeach; ?>
					</fieldset>
				<?php endif; ?>

				<?php if ( count( $d['tallas'] ) > 1 ) : ?>
					<fieldset class="vitrina-hero__opciones vitrina-hero__tallas">
						<legend>Talla</legend>
						<?php foreach ( $d['tallas'] as $t ) : ?>
							<button type="button" class="vitrina-hero__talla" data-talla="<?php echo esc_attr( $t ); ?>" aria-pressed="false"><?php echo esc_html( $t ); ?></button>
						<?php endforeach; ?>
					</fieldset>
				<?php endif; ?>

				<div class="vitrina-hero__acciones">
					<button type="button" class="vitrina-hero__agregar"<?php disabled( ! $d['hay'] ); ?>><?php echo $d['hay'] ? 'Agregar al carrito' : 'Agotado'; ?></button>
					<?php if ( $wa ) : ?>
						<a class="vitrina-hero__wa" href="<?php echo esc_attr( 'https://wa.me/' . $wa . '?text=' . rawurlencode( 'Hola, quiero consultar por: ' . $d['nombre'] . ' ' . $d['enlace'] ) ); ?>" target="_blank" rel="noopener">Preguntar por WhatsApp</a>
					<?php endif; ?>
				</div>
				<p class="vitrina-hero__aviso" role="status" aria-live="polite"></p>
				<a class="vitrina-hero__detalles" href="<?php echo esc_url( $d['enlace'] ); ?>">Ver detalles del producto</a>
			</div>
		</section>
	<?php endforeach; ?>

	<?php if ( $total > 1 ) : ?>
		<nav class="pragui-vitrina__nav" aria-label="Productos de la vitrina">
			<?php foreach ( $productos as $i => $producto ) : ?>
				<a href="#vitrina-<?php echo esc_attr( $producto->get_id() ); ?>" aria-label="<?php echo esc_attr( $producto->get_name() ); ?>"><span><?php echo esc_html( $producto->get_name() ); ?></span></a>
			<?php endforeach; ?>
		</nav>
	<?php endif; ?>
</div>
