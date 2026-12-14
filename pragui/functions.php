<?php
/**
 * Tema Pragui.
 *
 * Qué hace este archivo:
 *  - Carga la hoja de estilos del tema (también en el editor).
 *  - Registra las categorías de secciones (patrones) de Pragui.
 *  - Modo demo: permite cambiar de variación con ?estilo=moderno y muestra la barra de estilos.
 *  - Vista de una sola sección: /?pragui_patron=galeria-mosaico (para el botón "Ver ejemplos").
 */

defined( 'ABSPATH' ) || exit;

require_once __DIR__ . '/inc/carta.php';
require_once __DIR__ . '/inc/demo.php';
require_once __DIR__ . '/inc/tienda.php';

const PRAGUI_ESTILOS = array(
	'clasico'  => 'Clásico',
	'moderno'  => 'Moderno',
	'nocturno' => 'Nocturno',
	'minimal'  => 'Minimal',
	'salvia'   => 'Salvia',
	'bruma'    => 'Bruma',
	'marea'    => 'Marea',
	'atardecer' => 'Atardecer',
	'catastro' => 'Catastro',
	'plaza'    => 'Plaza',
	'costa'    => 'Costa',
	'cosmos'   => 'Cosmos',
);

/** Estilos que ofrece la barra de la demo (cada demo elige los suyos con la opción pragui_estilos_demo). */
function pragui_estilos_demo() {
	$elegidos = (array) get_option( 'pragui_estilos_demo', array( 'clasico', 'moderno', 'nocturno', 'minimal' ) );
	$lista    = array();
	foreach ( $elegidos as $slug ) {
		if ( isset( PRAGUI_ESTILOS[ $slug ] ) ) {
			$lista[ $slug ] = PRAGUI_ESTILOS[ $slug ];
		}
	}
	return $lista;
}

add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'editor-styles' );
		add_editor_style( 'style.css' );
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'pragui', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
	}
);

add_action(
	'init',
	function () {
		$categorias = array(
			'pragui-portada'   => 'Pragui: portada',
			'pragui-carta'     => 'Pragui: carta',
			'pragui-galeria'   => 'Pragui: galería',
			'pragui-confianza' => 'Pragui: reseñas',
			'pragui-contacto'  => 'Pragui: ubicación y contacto',
			'pragui-tienda'    => 'Pragui: tienda',
			'pragui-salud'     => 'Pragui: consulta y agenda',
			'pragui-propiedades' => 'Pragui: corredora de propiedades',
			'pragui-informacion' => 'Pragui: página de información',
		);
		foreach ( $categorias as $slug => $nombre ) {
			register_block_pattern_category( $slug, array( 'label' => $nombre ) );
		}
	}
);

/** URL de una imagen del tema. */
function pragui_img( $archivo ) {
	return esc_url( get_theme_file_uri( 'assets/img/' . $archivo ) );
}

/** ¿Este sitio es una demo? Se activa con la opción pragui_demo (la pone inc/demo.php). */
function pragui_es_demo() {
	return (bool) get_option( 'pragui_demo' );
}

/**
 * Variación de estilo pedida por URL (?estilo=) o recordada en una cookie.
 * Solo funciona en sitios demo y nunca dentro del panel.
 */
function pragui_estilo_activo() {
	static $estilo = null;
	if ( null !== $estilo ) {
		return $estilo;
	}
	$estilo = '';
	if ( is_admin() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ! pragui_es_demo() ) {
		return $estilo;
	}
	$pedido = isset( $_GET['estilo'] ) ? sanitize_key( wp_unslash( $_GET['estilo'] ) ) : '';
	if ( $pedido && isset( PRAGUI_ESTILOS[ $pedido ] ) ) {
		$estilo = $pedido;
		if ( ! headers_sent() ) {
			setcookie( 'pragui_estilo', $pedido, 0, COOKIEPATH ? COOKIEPATH : '/' );
		}
	} elseif ( isset( $_COOKIE['pragui_estilo'] ) && isset( PRAGUI_ESTILOS[ sanitize_key( $_COOKIE['pragui_estilo'] ) ] ) ) {
		$estilo = sanitize_key( $_COOKIE['pragui_estilo'] );
	} else {
		// Estilo con que abre cada demo (por ejemplo, la tienda abre en Minimal).
		$defecto = sanitize_key( (string) get_option( 'pragui_estilo_defecto', '' ) );
		$estilo  = isset( PRAGUI_ESTILOS[ $defecto ] ) ? $defecto : '';
	}
	return $estilo;
}

add_filter(
	'wp_theme_json_data_user',
	function ( $theme_json ) {
		$estilo = pragui_estilo_activo();
		if ( ! $estilo ) {
			return $theme_json;
		}
		$archivo = get_theme_file_path( "styles/{$estilo}.json" );
		if ( ! file_exists( $archivo ) ) {
			return $theme_json;
		}
		$datos = wp_json_file_decode( $archivo, array( 'associative' => true ) );
		unset( $datos['title'] );
		return $theme_json->update_with( $datos );
	}
);

/** Barra flotante para cambiar de variación en los sitios demo. */
add_action(
	'wp_footer',
	function () {
		if ( ! pragui_es_demo() || isset( $_GET['pragui_patron'] ) ) {
			return;
		}
		$estilos = pragui_estilos_demo();
		$actual  = pragui_estilo_activo() ? pragui_estilo_activo() : 'clasico';
		// Un puntito azul que se abre al tocarlo, para no tapar el diseño.
		echo '<div class="pragui-demo"><button type="button" class="pragui-demo__boton" aria-expanded="false" aria-controls="pragui-demo-estilos" aria-label="Cambiar el estilo de la demo"><span aria-hidden="true"></span></button>';
		echo '<nav id="pragui-demo-estilos" class="pragui-demo__lista" aria-label="Estilos de la demo" hidden>';
		foreach ( $estilos as $slug => $nombre ) {
			printf(
				'<a href="%s" aria-current="%s">%s</a>',
				esc_url( add_query_arg( 'estilo', $slug ) ),
				$slug === $actual ? 'true' : 'false',
				esc_html( $nombre )
			);
		}
		echo '</nav></div>';
		?>
		<script>
		( function () {
			var caja = document.querySelector( '.pragui-demo' );
			if ( ! caja ) return;
			var boton = caja.querySelector( 'button' ), lista = caja.querySelector( 'nav' );
			function poner( abierta ) {
				lista.hidden = ! abierta;
				boton.setAttribute( 'aria-expanded', String( abierta ) );
				caja.classList.toggle( 'abierta', abierta );
			}
			boton.addEventListener( 'click', function () { poner( lista.hidden ); } );
			document.addEventListener( 'click', function ( e ) { if ( ! caja.contains( e.target ) ) poner( false ); } );
			document.addEventListener( 'keydown', function ( e ) { if ( e.key === 'Escape' ) poner( false ); } );
		} )();
		</script>
		<?php
	}
);

/**
 * Encabezado: se esconde al bajar y vuelve a aparecer al subir (también al recorrerlo con el teclado).
 */
add_action(
	'wp_footer',
	function () {
		?>
		<script>
		( function () {
			var h = document.querySelector( '.wp-site-blocks > header' );
			if ( ! h || ! h.querySelector( '.encabezado' ) ) return;
			var y = window.scrollY, pedido = false;
			window.addEventListener( 'scroll', function () {
				if ( pedido ) return;
				pedido = true;
				requestAnimationFrame( function () {
					var n = window.scrollY, d = n - y;
					var menu = document.querySelector( '.wp-block-navigation__responsive-container.is-menu-open' );
					if ( n < 90 || menu ) h.classList.remove( 'encabezado-oculto' );
					else if ( d > 8 ) h.classList.add( 'encabezado-oculto' );
					else if ( d < -8 ) h.classList.remove( 'encabezado-oculto' );
					if ( Math.abs( d ) > 8 || n < 90 ) y = n;
					pedido = false;
				} );
			}, { passive: true } );
			h.addEventListener( 'focusin', function () { h.classList.remove( 'encabezado-oculto' ); } );
		} )();
		</script>
		<?php
	}
);

/**
 * Vista de una sola sección: /?pragui_patron=galeria-mosaico&estilo=nocturno
 * Muestra solo ese patrón, sin encabezado ni pie, para incrustarlo en la tienda de créditos.
 */
add_action(
	'template_redirect',
	function () {
		if ( ! isset( $_GET['pragui_patron'] ) ) {
			return;
		}
		$slug   = 'pragui/' . sanitize_key( wp_unslash( $_GET['pragui_patron'] ) );
		$patron = WP_Block_Patterns_Registry::get_instance()->get_registered( $slug );
		if ( ! $patron ) {
			status_header( 404 );
			exit( 'Sección no encontrada.' );
		}
		show_admin_bar( false );
		$html = do_blocks( $patron['content'] );
		?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<?php wp_head(); ?>
</head>
<body class="pragui-vista-patron">
<div class="wp-site-blocks"><?php echo $html; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
<?php wp_footer(); ?>
</body>
</html>
		<?php
		exit;
	}
);

/**
 * Las fotos del tema quedan guardadas en las páginas con la dirección completa del sitio
 * donde se creó la demo. Si el sitio cambia de dirección (Playground, clonar a un cliente,
 * pasar de prueba a producción), se corrigen solas al mostrar la página.
 */
add_filter(
	'the_content',
	function ( $html ) {
		$carpeta = preg_quote( '/themes/' . get_template() . '/assets/img/', '#' );
		return preg_replace( '#https?://[^"\'\s)]*?' . $carpeta . '#', get_theme_file_uri( 'assets/img/' ), $html );
	},
	1
);
