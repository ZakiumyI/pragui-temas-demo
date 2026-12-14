<?php
/**
 * Panel: datos de cada propiedad, columnas de la lista y ajustes (mapa, WhatsApp, correo).
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'add_meta_boxes_propiedad',
	function () {
		add_meta_box( 'pragui_prop_datos', 'Datos de la propiedad', 'pragui_prop_caja', 'propiedad', 'normal', 'high' );
	}
);

function pragui_prop_caja( $post ) {
	wp_nonce_field( 'pragui_prop_guardar', 'pragui_prop_nonce' );
	$m = fn( $k, $d = '' ) => pragui_prop_meta( $post->ID, $k, $d );
	$campo = function ( $k, $label, $tipo = 'number', $extra = '' ) use ( $m ) {
		printf(
			'<p><label for="pp-%1$s"><strong>%2$s</strong></label><br><input id="pp-%1$s" name="pragui_prop[%1$s]" type="%3$s" value="%4$s" class="widefat" %5$s></p>',
			esc_attr( $k ),
			esc_html( $label ),
			esc_attr( $tipo ),
			esc_attr( $m( $k ) ),
			$extra // phpcs:ignore
		);
	};
	$select = function ( $k, $label, $opciones, $def ) use ( $m ) {
		printf( '<p><label for="pp-%1$s"><strong>%2$s</strong></label><br><select id="pp-%1$s" name="pragui_prop[%1$s]" class="widefat">', esc_attr( $k ), esc_html( $label ) );
		foreach ( $opciones as $v => $t ) {
			printf( '<option value="%s" %s>%s</option>', esc_attr( $v ), selected( $m( $k, $def ), $v, false ), esc_html( $t ) );
		}
		echo '</select></p>';
	};
	echo '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:0 16px">';
	$select( 'estado', 'Estado', PRAGUI_PROP_ESTADOS, 'disponible' );
	$select( 'tipo', 'Tipo', PRAGUI_PROP_TIPOS, 'casa' );
	$campo( 'precio_uf', 'Precio (UF)', 'number', 'step="1" min="0"' );
	$campo( 'comuna', 'Comuna', 'text' );
	$campo( 'sector', 'Sector o barrio (opcional)', 'text' );
	$campo( 'dormitorios', 'Dormitorios', 'number', 'min="0"' );
	$campo( 'banos', 'Baños', 'number', 'min="0"' );
	$campo( 'm2', 'Superficie construida (m²)', 'number', 'step="0.1" min="0"' );
	$campo( 'm2_terreno', 'Terreno (m²)', 'number', 'step="0.1" min="0"' );
	$campo( 'etiqueta', 'Etiqueta (opcional)', 'text', 'placeholder="Nueva, Rebajada..."' );
	$campo( 'dias_venta', 'Días en venderse (si se vendió)', 'number', 'min="0"' );
	$campo( 'lat', 'Latitud', 'number', 'step="any"' );
	$campo( 'lng', 'Longitud', 'number', 'step="any"' );
	echo '</div>';
	printf( '<p><label for="pp-car"><strong>Características</strong> <span class="description">(una por línea: Casa esquina, Patio techado...)</span></label><br><textarea id="pp-car" name="pragui_prop[caracteristicas]" rows="4" class="widefat">%s</textarea></p>', esc_textarea( $m( 'caracteristicas' ) ) );
	printf(
		'<p><label><input type="checkbox" name="pragui_prop[exacta]" value="1" %s> Mostrar la ubicación exacta en el mapa</label><br><span class="description">Por defecto el mapa muestra un punto a unos 100 metros, para cuidar la privacidad de los dueños. Para ubicar la casa: en Google Maps, clic derecho sobre ella y copia los números (el primero es la latitud).</span></p>',
		checked( $m( 'exacta' ), '1', false )
	);
	$galeria = (string) $m( 'galeria' );
	echo '<p><strong>Fotos</strong> <span class="description">(la imagen destacada va primero)</span></p><div id="pp-fotos" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">';
	foreach ( array_filter( explode( ',', $galeria ) ) as $f ) {
		echo wp_get_attachment_image( (int) $f, array( 90, 90 ), false, array( 'style' => 'width:90px;height:90px;object-fit:cover;border-radius:4px' ) );
	}
	printf( '</div><input type="hidden" id="pp-galeria" name="pragui_prop[galeria]" value="%s"><button type="button" class="button" id="pp-elegir">Elegir fotos</button>', esc_attr( $galeria ) );
	?>
	<script>
	jQuery( function ( $ ) {
		$( '#pp-elegir' ).on( 'click', function () {
			var marco = wp.media( { title: 'Fotos de la propiedad', button: { text: 'Usar estas fotos' }, multiple: 'add', library: { type: 'image' } } );
			marco.on( 'open', function () {
				var sel = marco.state().get( 'selection' );
				$( '#pp-galeria' ).val().split( ',' ).filter( Boolean ).forEach( function ( id ) { sel.add( wp.media.attachment( id ) ); } );
			} );
			marco.on( 'select', function () {
				var fotos = marco.state().get( 'selection' ).toJSON();
				$( '#pp-galeria' ).val( fotos.map( function ( f ) { return f.id; } ).join( ',' ) );
				$( '#pp-fotos' ).html( fotos.map( function ( f ) { var u = ( f.sizes && f.sizes.thumbnail ? f.sizes.thumbnail.url : f.url ); return '<img src="' + u + '" style="width:90px;height:90px;object-fit:cover;border-radius:4px">'; } ).join( '' ) );
			} );
			marco.open();
		} );
	} );
	</script>
	<?php
}

add_action( 'admin_enqueue_scripts', function ( $h ) {
	if ( in_array( $h, array( 'post.php', 'post-new.php' ), true ) && 'propiedad' === get_current_screen()->post_type ) {
		wp_enqueue_media();
	}
} );

add_action(
	'save_post_propiedad',
	function ( $id ) {
		if ( ! isset( $_POST['pragui_prop_nonce'] ) || ! wp_verify_nonce( sanitize_key( $_POST['pragui_prop_nonce'] ), 'pragui_prop_guardar' ) || ! current_user_can( 'edit_post', $id ) ) {
			return;
		}
		$v = isset( $_POST['pragui_prop'] ) ? wp_unslash( (array) $_POST['pragui_prop'] ) : array(); // phpcs:ignore
		$textos = array( 'comuna', 'sector', 'etiqueta' );
		foreach ( array( 'precio_uf', 'dormitorios', 'banos', 'm2', 'm2_terreno', 'dias_venta', 'lat', 'lng' ) as $k ) {
			update_post_meta( $id, '_' . $k, '' === ( $v[ $k ] ?? '' ) ? '' : (float) str_replace( ',', '.', $v[ $k ] ) );
		}
		foreach ( $textos as $k ) {
			update_post_meta( $id, '_' . $k, sanitize_text_field( $v[ $k ] ?? '' ) );
		}
		update_post_meta( $id, '_estado', isset( PRAGUI_PROP_ESTADOS[ $v['estado'] ?? '' ] ) ? $v['estado'] : 'disponible' );
		update_post_meta( $id, '_tipo', isset( PRAGUI_PROP_TIPOS[ $v['tipo'] ?? '' ] ) ? $v['tipo'] : 'casa' );
		update_post_meta( $id, '_caracteristicas', sanitize_textarea_field( $v['caracteristicas'] ?? '' ) );
		update_post_meta( $id, '_exacta', empty( $v['exacta'] ) ? '' : '1' );
		update_post_meta( $id, '_galeria', implode( ',', array_filter( array_map( 'absint', explode( ',', $v['galeria'] ?? '' ) ) ) ) );
	}
);

/* Columnas de la lista */
add_filter(
	'manage_propiedad_posts_columns',
	function ( $c ) {
		return array( 'cb' => $c['cb'], 'title' => 'Propiedad', 'pp_precio' => 'Precio', 'pp_comuna' => 'Comuna', 'pp_estado' => 'Estado', 'date' => 'Fecha' );
	}
);
add_action(
	'manage_propiedad_posts_custom_column',
	function ( $col, $id ) {
		if ( 'pp_precio' === $col ) {
			echo esc_html( pragui_prop_uf( pragui_prop_meta( $id, 'precio_uf' ) ) );
		} elseif ( 'pp_comuna' === $col ) {
			echo esc_html( pragui_prop_meta( $id, 'comuna' ) );
		} elseif ( 'pp_estado' === $col ) {
			$e = pragui_prop_meta( $id, 'estado', 'disponible' );
			$c = array( 'disponible' => '#1d7a46', 'reservada' => '#b26a00', 'vendida' => '#777' );
			printf( '<strong style="color:%s">%s</strong>', esc_attr( $c[ $e ] ?? '#333' ), esc_html( PRAGUI_PROP_ESTADOS[ $e ] ?? $e ) );
		}
	},
	10,
	2
);

/* Ajustes */
add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'edit.php?post_type=propiedad', 'Ajustes de propiedades', 'Ajustes', 'manage_options', 'pragui-prop', 'pragui_prop_pagina_ajustes' );
	}
);
add_action(
	'admin_init',
	function () {
		register_setting(
			'pragui_prop',
			'pragui_prop',
			array(
				'type'              => 'array',
				'sanitize_callback' => fn( $v ) => array(
					'estilo'    => esc_url_raw( $v['estilo'] ?? '' ),
					'whatsapp'  => preg_replace( '/\D/', '', $v['whatsapp'] ?? '' ),
					'correo'    => sanitize_email( $v['correo'] ?? '' ),
					'corredora' => sanitize_text_field( $v['corredora'] ?? '' ),
					'zona'      => sanitize_text_field( $v['zona'] ?? '' ),
				),
			)
		);
	}
);
function pragui_prop_pagina_ajustes() {
	$a = pragui_prop_ajustes();
	?>
	<div class="wrap"><h1>Ajustes de propiedades</h1>
	<form method="post" action="options.php"><?php settings_fields( 'pragui_prop' ); ?>
	<table class="form-table" role="presentation">
		<tr><th><label for="pp-cor">Nombre de la corredora</label></th><td><input id="pp-cor" class="regular-text" name="pragui_prop[corredora]" value="<?php echo esc_attr( $a['corredora'] ); ?>"></td></tr>
		<tr><th><label for="pp-zona">Zona</label></th><td><input id="pp-zona" class="regular-text" name="pragui_prop[zona]" value="<?php echo esc_attr( $a['zona'] ); ?>" placeholder="Ñuñoa y La Reina"></td></tr>
		<tr><th><label for="pp-wa">WhatsApp</label></th><td><input id="pp-wa" class="regular-text" name="pragui_prop[whatsapp]" value="<?php echo esc_attr( $a['whatsapp'] ); ?>" placeholder="56912345678"></td></tr>
		<tr><th><label for="pp-mail">Avisarme a</label></th><td><input id="pp-mail" type="email" class="regular-text" name="pragui_prop[correo]" value="<?php echo esc_attr( $a['correo'] ); ?>"></td></tr>
		<tr><th><label for="pp-est">Estilo del mapa</label></th><td><input id="pp-est" class="large-text" name="pragui_prop[estilo]" value="<?php echo esc_attr( $a['estilo'] ); ?>"><p class="description">Por defecto OpenFreeMap (gratis, sin clave). Los colores se adaptan solos a la paleta del sitio.</p></td></tr>
	</table><?php submit_button( 'Guardar' ); ?></form></div>
	<?php
}
