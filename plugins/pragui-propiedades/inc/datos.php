<?php
/**
 * Propiedades: tipo de contenido público "propiedad" con sus datos.
 * Metadatos: _precio_uf, _comuna, _tipo (casa|departamento|terreno|oficina), _dormitorios, _banos, _m2, _m2_terreno,
 * _estado (disponible|reservada|vendida), _etiqueta (Nueva, Rebajada...), _lat, _lng (ubicación aproximada), _dias_venta, _galeria (IDs).
 */

defined( 'ABSPATH' ) || exit;

const PRAGUI_PROP_ESTADOS = array(
	'disponible' => 'Disponible',
	'reservada'  => 'Reservada',
	'vendida'    => 'Vendida',
);
const PRAGUI_PROP_TIPOS = array(
	'casa'         => 'Casa',
	'departamento' => 'Departamento',
	'terreno'      => 'Terreno',
	'oficina'      => 'Oficina',
);

add_action(
	'init',
	function () {
		register_post_type(
			'propiedad',
			array(
				'labels'        => array(
					'name'          => 'Propiedades',
					'singular_name' => 'Propiedad',
					'add_new_item'  => 'Agregar propiedad',
					'edit_item'     => 'Editar propiedad',
					'all_items'     => 'Todas las propiedades',
					'not_found'     => 'Todavía no hay propiedades.',
					'menu_name'     => 'Propiedades',
				),
				'public'        => true,
				'has_archive'   => 'propiedades',
				'rewrite'       => array( 'slug' => 'propiedad' ),
				'menu_icon'     => 'dashicons-admin-home',
				'menu_position' => 24,
				'supports'      => array( 'title', 'editor', 'thumbnail', 'excerpt' ),
				'show_in_rest'  => true,
			)
		);
		foreach ( array( '_precio_uf', '_dormitorios', '_banos', '_m2', '_m2_terreno', '_lat', '_lng', '_dias_venta' ) as $k ) {
			register_post_meta( 'propiedad', $k, array( 'type' => 'number', 'single' => true, 'show_in_rest' => false ) );
		}
	}
);

function pragui_prop_meta( $id, $k, $def = '' ) {
	$v = get_post_meta( $id, '_' . $k, true );
	return '' === $v ? $def : $v;
}

/** Datos de una propiedad listos para mostrar o pasar al JavaScript. */
function pragui_prop_datos( $id ) {
	$fotos = array_values( array_filter( array_map( 'absint', explode( ',', (string) pragui_prop_meta( $id, 'galeria' ) ) ) ) );
	if ( has_post_thumbnail( $id ) ) {
		array_unshift( $fotos, get_post_thumbnail_id( $id ) );
	}
	$fotos = array_values( array_unique( $fotos ) );
	$tipo  = pragui_prop_meta( $id, 'tipo', 'casa' );
	$d     = array(
		'id'          => $id,
		'titulo'      => get_the_title( $id ),
		'enlace'      => get_permalink( $id ),
		'estado'      => pragui_prop_meta( $id, 'estado', 'disponible' ),
		'tipo'        => $tipo,
		'tipoTexto'   => PRAGUI_PROP_TIPOS[ $tipo ] ?? 'Propiedad',
		'comuna'      => pragui_prop_meta( $id, 'comuna' ),
		'sector'      => pragui_prop_meta( $id, 'sector' ),
		'caracteristicas' => array_values( array_filter( array_map( 'trim', preg_split( '/\r\n|\r|\n/', (string) pragui_prop_meta( $id, 'caracteristicas' ) ) ) ) ),
		'precio'      => (float) pragui_prop_meta( $id, 'precio_uf', 0 ),
		'dormitorios' => (int) pragui_prop_meta( $id, 'dormitorios', 0 ),
		'banos'       => (int) pragui_prop_meta( $id, 'banos', 0 ),
		'm2'          => (float) pragui_prop_meta( $id, 'm2', 0 ),
		'm2Terreno'   => (float) pragui_prop_meta( $id, 'm2_terreno', 0 ),
		'etiqueta'    => pragui_prop_meta( $id, 'etiqueta' ),
		'lat'         => (float) pragui_prop_meta( $id, 'lat', 0 ),
		'lng'         => (float) pragui_prop_meta( $id, 'lng', 0 ),
		'diasVenta'   => (int) pragui_prop_meta( $id, 'dias_venta', 0 ),
		'foto'        => $fotos ? wp_get_attachment_image_url( $fotos[0], 'large' ) : '',
		'fotos'       => array_values( array_filter( array_map( fn( $f ) => wp_get_attachment_image_url( $f, 'large' ), $fotos ) ) ),
	);
	// Por privacidad, en el mapa se muestra una ubicación aproximada (unos 100 m de la real), salvo que se pida la exacta.
	if ( '1' !== pragui_prop_meta( $id, 'exacta' ) && $d['lat'] ) {
		$h          = crc32( 'pragui' . $id );
		$d['lat'] += ( ( $h & 0xff ) / 255 - 0.5 ) * 0.0018;
		$d['lng'] += ( ( ( $h >> 8 ) & 0xff ) / 255 - 0.5 ) * 0.0021;
	}
	$d['precioTexto'] = pragui_prop_uf( $d['precio'] );
	$d['lugar']       = trim( ( $d['sector'] ? $d['sector'] . ', ' : '' ) . $d['comuna'], ', ' );
	$d['resumen']     = pragui_prop_resumen( $d );
	return $d;
}

function pragui_prop_uf( $uf ) {
	return $uf ? 'UF ' . number_format( (float) $uf, 0, ',', '.' ) : '';
}

/** "Casa 3D 2B · 120 m²" */
function pragui_prop_resumen( $d ) {
	$partes = array( $d['tipoTexto'] . ( $d['dormitorios'] ? ' ' . $d['dormitorios'] . 'D' : '' ) . ( $d['banos'] ? ' ' . $d['banos'] . 'B' : '' ) );
	if ( $d['m2'] ) {
		$partes[] = rtrim( rtrim( number_format( $d['m2'], 1, ',', '.' ), '0' ), ',' ) . ' m²';
	}
	return implode( ' · ', $partes );
}

/** Lista de propiedades por estado (disponible + reservada salen juntas en "disponibles"). */
function pragui_prop_lista( $estados = array( 'disponible', 'reservada' ), $max = -1 ) {
	$ids = get_posts(
		array(
			'post_type'   => 'propiedad',
			'post_status' => 'publish',
			'numberposts' => $max,
			'fields'      => 'ids',
			'orderby'     => 'menu_order date',
			'order'       => 'ASC',
			'meta_query'  => array( array( 'key' => '_estado', 'value' => $estados, 'compare' => 'IN' ) ), // phpcs:ignore
		)
	);
	return array_map( 'pragui_prop_datos', $ids );
}

/** Tarjeta de propiedad (la usan el mapa, la ficha y el recorrido). */
function pragui_prop_tarjeta( $d, $clase = '' ) {
	ob_start();
	?>
	<article class="prop-tarjeta <?php echo esc_attr( $clase ); ?>" data-id="<?php echo (int) $d['id']; ?>" data-tipo="<?php echo esc_attr( $d['tipo'] ); ?>" data-dormitorios="<?php echo (int) $d['dormitorios']; ?>" data-precio="<?php echo esc_attr( $d['precio'] ); ?>">
		<a href="<?php echo esc_url( $d['enlace'] ); ?>" class="prop-tarjeta__enlace">
			<div class="prop-tarjeta__foto">
				<?php if ( $d['foto'] ) : ?>
					<img src="<?php echo esc_url( $d['foto'] ); ?>" alt="" loading="lazy">
				<?php endif; ?>
				<?php if ( 'vendida' === $d['estado'] ) : ?>
					<em class="prop-etiqueta prop-etiqueta--vendida">Vendida<?php echo $d['diasVenta'] ? esc_html( ' en ' . $d['diasVenta'] . ' días' ) : ''; ?></em>
				<?php elseif ( 'reservada' === $d['estado'] ) : ?>
					<em class="prop-etiqueta prop-etiqueta--reservada">Reservada</em>
				<?php elseif ( $d['etiqueta'] ) : ?>
					<em class="prop-etiqueta"><?php echo esc_html( $d['etiqueta'] ); ?></em>
				<?php endif; ?>
			</div>
			<div class="prop-tarjeta__info">
				<?php if ( 'vendida' !== $d['estado'] ) : ?>
					<p class="prop-tarjeta__precio<?php echo $d['precio'] ? '' : ' prop-tarjeta__precio--consultar'; ?>"><?php echo esc_html( $d['precioTexto'] ? $d['precioTexto'] : 'Precio a consultar' ); ?></p>
				<?php endif; ?>
				<h3 class="prop-tarjeta__titulo"><?php echo esc_html( $d['titulo'] ); ?></h3>
				<p class="prop-tarjeta__datos"><?php echo esc_html( trim( $d['lugar'] . ' · ' . $d['resumen'], ' ·' ) ); ?></p>
			</div>
		</a>
	</article>
	<?php
	return ob_get_clean();
}
