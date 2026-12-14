<?php
/**
 * Escena 3D del local: HTML del bloque. La escena la dibuja build/escena.js.
 *
 * @var array $attributes
 */

defined( 'ABSPATH' ) || exit;

$a = $attributes;

$pizarra = array();
foreach ( preg_split( '/\r\n|\r|\n/', (string) $a['pizarra'] ) as $linea ) {
	$partes = array_map( 'trim', explode( '|', $linea ) );
	if ( '' !== $partes[0] ) {
		$pizarra[] = array( $partes[0], $partes[1] ?? '' );
	}
}

$puntos = array();
foreach ( (array) $a['puntos'] as $p ) {
	if ( empty( $p['lugar'] ) || empty( $p['etiqueta'] ) ) {
		continue;
	}
	$enlace   = isset( $p['enlace'] ) ? (string) $p['enlace'] : '';
	$puntos[] = array(
		'lugar'    => sanitize_key( $p['lugar'] ),
		'etiqueta' => wp_strip_all_tags( $p['etiqueta'] ),
		'titulo'   => wp_strip_all_tags( $p['titulo'] ?? '' ),
		'texto'    => wp_strip_all_tags( $p['texto'] ?? '' ),
		'enlace'   => $enlace && '#' === $enlace[0] ? '#' . sanitize_title( substr( $enlace, 1 ) ) : esc_url_raw( $enlace ),
		'boton'    => wp_strip_all_tags( $p['boton'] ?? '' ),
	);
}

/**
 * Limpia la configuración del local: fotos como URL, colores como hex, números y textos cortos.
 */
if ( ! function_exists( 'pragui_escena_limpiar' ) ) {
	function pragui_escena_limpiar( $v, $clave = '' ) {
		if ( is_array( $v ) ) {
			$r = array();
			foreach ( $v as $k => $x ) {
				$r[ is_int( $k ) ? $k : sanitize_key( $k ) ] = pragui_escena_limpiar( $x, is_int( $k ) ? $clave : $k );
			}
			return $r;
		}
		if ( is_bool( $v ) || is_int( $v ) || is_float( $v ) ) {
			return $v;
		}
		$v = (string) $v;
		if ( in_array( $clave, array( 'foto', 'logo' ), true ) ) {
			return esc_url_raw( $v );
		}
		if ( '#' === substr( $v, 0, 1 ) ) {
			return (string) sanitize_hex_color( $v );
		}
		return sanitize_key( $v );
	}
}

$config = array(
	'nombre'        => $a['nombre'] ? $a['nombre'] : get_bloginfo( 'name' ),
	'tituloPizarra' => $a['tituloPizarra'],
	'pizarra'       => $pizarra,
	'modo'          => $a['modo'],
	'puntos'        => $puntos,
	'local'         => pragui_escena_limpiar( (array) ( $a['local'] ?? array() ) ),
);

$imagen = $a['imagen'] ? $a['imagen'] : ( function_exists( 'pragui_img' ) ? pragui_img( 'hero.jpg' ) : '' );
$envoltorio = get_block_wrapper_attributes( array( 'class' => 'pragui-escena' ) );
?>
<section <?php echo $envoltorio; // phpcs:ignore ?> data-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>" aria-label="<?php echo esc_attr( 'El local de ' . $config['nombre'] . ' en 3D' ); ?>">
	<div class="pragui-escena__escenario">
		<div class="pragui-escena__lienzo"></div>
		<?php if ( $imagen ) : ?>
			<img class="pragui-escena__respaldo" src="<?php echo esc_url( $imagen ); ?>" alt="" fetchpriority="high">
		<?php endif; ?>
		<div class="pragui-escena__puntos"></div>
		<button type="button" class="pragui-escena__hora" aria-pressed="false">Ver de noche</button>
		<p class="pragui-escena__ayuda">Arrastra para recorrer el local</p>
		<div class="pragui-escena__panel" role="dialog" aria-modal="false" hidden>
			<button type="button" class="pragui-escena__cerrar" aria-label="Cerrar y volver a la vista completa">×</button>
			<h3 tabindex="-1"></h3>
			<p></p>
			<a href="#" hidden></a>
		</div>
	</div>
	<div class="pragui-escena__texto">
		<?php if ( $a['dato'] ) : ?>
			<p class="pragui-escena__dato"><?php echo esc_html( $a['dato'] ); ?></p>
		<?php endif; ?>
		<h1 class="pragui-escena__titulo wp-block-heading"><?php echo esc_html( $a['titulo'] ); ?></h1>
		<?php if ( $a['bajada'] ) : ?>
			<p class="pragui-escena__bajada"><?php echo esc_html( $a['bajada'] ); ?></p>
		<?php endif; ?>
		<div class="pragui-escena__botones wp-block-buttons">
			<?php if ( $a['boton1Texto'] ) : ?>
				<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $a['boton1Enlace'] ); ?>"><?php echo esc_html( $a['boton1Texto'] ); ?></a></div>
			<?php endif; ?>
			<?php if ( $a['boton2Texto'] ) : ?>
				<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $a['boton2Enlace'] ); ?>"><?php echo esc_html( $a['boton2Texto'] ); ?></a></div>
			<?php endif; ?>
		</div>
	</div>
</section>
