<?php
/**
 * Demo "Marcela Fuentes, corredora de propiedades" (molde Información, estándar). Persona, casas y clientes ficticios.
 * Página de presentación: casas en tarjetas (sin mapa), cómo trabaja, trayectoria, testimonios y contacto.
 */

defined( 'ABSPATH' ) || exit;

function pragui_demo_informacion() {
	if ( ! function_exists( 'pragui_img' ) ) {
		return new WP_Error( 'sin_tema', 'Falta activar el tema Pragui.' );
	}
	if ( ! function_exists( 'pragui_prop_datos' ) ) {
		return new WP_Error( 'sin_plugin', 'Falta activar el plugin Pragui · Propiedades.' );
	}
	update_option( 'blogname', 'Marcela Fuentes' );
	update_option( 'blogdescription', 'Corredora de propiedades en Valparaíso, Viña del Mar, Concón y Quilpué' );
	update_option( 'timezone_string', 'America/Santiago' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_demo_info_foto', 'propiedades/casa-5.webp' );
	update_option( 'pragui_estilo_defecto', 'costa' );
	update_option( 'pragui_estilos_demo', array( 'costa', 'catastro', 'plaza', 'minimal' ) );
	update_option(
		'pragui_prop',
		array_merge(
			pragui_prop_ajustes(),
			array(
				'corredora' => 'Marcela Fuentes',
				'zona'      => 'Valparaíso, Viña del Mar, Concón y Quilpué',
				'whatsapp'  => '56900000000',
				'correo'    => get_option( 'admin_email' ),
			)
		)
	);

	if ( ! get_posts( array( 'post_type' => 'propiedad', 'post_status' => 'any', 'numberposts' => 1 ) ) ) {
		pragui_demo_informacion_propiedades();
	}

	$contenido = pragui_demo_patrones( array( 'info-portada', 'info-propiedades', 'info-proceso', 'info-sobre-mi', 'info-testimonios', 'info-contacto' ) );
	$inicio    = pragui_demo_pagina( 'inicio', 'Inicio', $contenido );
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );
	foreach ( get_posts( array( 'post_type' => array( 'page', 'post' ), 'numberposts' => -1, 'exclude' => array( $inicio ), 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}

	$menu = pragui_demo_menu(
		'Menú información',
		array(
			'Casas en venta' => '#propiedades',
			'Cómo trabajo'   => '#proceso',
			'Sobre mí'       => '#sobre',
			'Contacto'       => '#contacto',
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"right"}} -->
<div class="wp-block-group"><!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /-->

<!-- wp:buttons {"className":"boton-agendar"} -->
<div class="wp-block-buttons boton-agendar"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://wa.me/56900000000">WhatsApp</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);
	flush_rewrite_rules();
	return $inicio;
}

/** Casas ficticias con las ilustraciones de fotos/propiedades: 3 en venta (una sin precio) y 3 vendidas. */
function pragui_demo_informacion_propiedades() {
	$foto  = fn( $f ) => pragui_demo_foto( $f, '', 'fotos/propiedades' );
	$int   = array( $foto( 'interior-1.webp' ), $foto( 'interior-2.webp' ), $foto( 'interior-3.webp' ) );
	$casas = array(
		array( 'Casa con vista al mar en Cerro Alegre', 'Valparaíso', 'Cerro Alegre', 'disponible', 6900, 3, 2, 'casa-2.webp', 'Casa de dos pisos restaurada, con terraza mirando a la bahía. A pasos de los paseos y ascensores del cerro.', "Vista al mar\nTerraza\nRestaurada" ),
		array( 'Casa familiar en Reñaca Alto', 'Viña del Mar', 'Reñaca Alto', 'disponible', 0, 4, 2, 'casa-6.webp', 'Casa amplia con patio, quincho y estacionamiento para dos autos. Cerca de colegios y locomoción.', "Patio con quincho\nEstacionamiento doble\nCerca de colegios" ),
		array( 'Casa de un piso en Quilpué centro', 'Quilpué', '', 'disponible', 4200, 3, 1, 'casa-1.webp', 'Casa de un piso, luminosa, a cuatro cuadras de la estación del Metro Valparaíso.', "Un piso\nCerca del metro" ),
		array( 'Casa vendida en Concón', 'Concón', '', 'vendida', 0, 3, 2, 'casa-3.webp', '', '' ),
		array( 'Casa vendida en Viña del Mar', 'Viña del Mar', '', 'vendida', 0, 3, 2, 'casa-4.webp', '', '' ),
		array( 'Casa vendida en Valparaíso', 'Valparaíso', '', 'vendida', 0, 2, 1, 'casa-5.webp', '', '' ),
	);
	foreach ( $casas as $i => $c ) {
		list( $titulo, $comuna, $sector, $estado, $uf, $dorm, $banos, $f, $texto, $carac ) = $c;
		$id = wp_insert_post(
			array(
				'post_type'    => 'propiedad',
				'post_status'  => 'publish',
				'post_title'   => $titulo,
				'post_content' => $texto ? '<!-- wp:paragraph --><p>' . esc_html( $texto ) . '</p><!-- /wp:paragraph -->' : '',
				'menu_order'   => $i,
			)
		);
		$portada = $foto( $f );
		if ( $portada ) {
			set_post_thumbnail( $id, $portada );
		}
		$meta = array( 'estado' => $estado, 'tipo' => 'casa', 'comuna' => $comuna, 'sector' => $sector, 'precio_uf' => $uf ? $uf : '', 'dormitorios' => $dorm, 'banos' => $banos, 'caracteristicas' => $carac, 'dias_venta' => 'vendida' === $estado ? 30 + $i * 9 : '' );
		if ( 'vendida' !== $estado ) {
			$meta['galeria'] = implode( ',', array_filter( array_merge( array( $foto( 'casa-' . ( ( $i + 3 ) % 6 + 1 ) . '.webp' ) ), $int ) ) );
		}
		foreach ( $meta as $k => $v ) {
			update_post_meta( $id, '_' . $k, $v );
		}
	}
}

/*
 * ---------------------------------------------------------------------------------------------
 * Premium: portafolio en capas (plugin pragui-capas). Contenido de zakiumy.com (Carlos Bustos),
 * publicado por él mismo como ejemplo.
 * ---------------------------------------------------------------------------------------------
 */
function pragui_demo_informacion_premium() {
	if ( ! function_exists( 'pragui_img' ) ) {
		return new WP_Error( 'sin_tema', 'Falta activar el tema Pragui.' );
	}
	if ( ! WP_Block_Type_Registry::get_instance()->is_registered( 'pragui/capas' ) ) {
		return new WP_Error( 'sin_plugin', 'Falta activar el plugin Pragui · Capas.' );
	}
	update_option( 'blogname', 'ZAKIUMY' );
	update_option( 'blogdescription', 'Carlos Bustos: astronomía, computación e ideas' );
	update_option( 'timezone_string', 'America/Santiago' );
	update_option( 'pragui_demo', 1 );
	update_option( 'pragui_estilo_defecto', 'cosmos' );
	update_option( 'pragui_estilos_demo', array( 'cosmos', 'atardecer', 'catastro' ) );

	$inicio = pragui_demo_pagina( 'inicio', 'Inicio', pragui_demo_capas_contenido() );
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $inicio );
	foreach ( get_posts( array( 'post_type' => array( 'page', 'post' ), 'numberposts' => -1, 'exclude' => array( $inicio ), 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}

	$menu = pragui_demo_menu(
		'Menú portafolio',
		array(
			'Origen'    => '#origen',
			'Ahora'     => '#ahora',
			'Proyectos' => '#proyectos',
			'Contacto'  => '#contacto',
		)
	);
	pragui_demo_encabezado(
		'<!-- wp:group {"align":"full","className":"encabezado","style":{"spacing":{"padding":{"top":"var:preset|spacing|20","bottom":"var:preset|spacing|20"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull encabezado" style="padding-top:var(--wp--preset--spacing--20);padding-bottom:var(--wp--preset--spacing--20)"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"right"}} -->
<div class="wp-block-group"><!-- wp:navigation {"ref":' . (int) $menu . ',"overlayMenu":"mobile","layout":{"type":"flex","justifyContent":"right"}} /-->

<!-- wp:buttons {"className":"boton-agendar"} -->
<div class="wp-block-buttons boton-agendar"><!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="mailto:cbustosanriquez@gmail.com">Escríbeme</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->'
	);
	return $inicio;
}

/** Una capa del bloque Capas: un grupo con sus clases y, si se da, un ancla. */
function pragui_demo_capa( $clases, $interior, $ancla = '' ) {
	$attrs = array( 'className' => 'capa ' . $clases, 'layout' => array( 'type' => 'constrained' ) );
	if ( $ancla ) {
		$attrs = array( 'anchor' => $ancla ) + $attrs;
	}
	$id = $ancla ? ' id="' . esc_attr( $ancla ) . '"' : '';
	return '<!-- wp:group ' . wp_json_encode( $attrs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . " -->\n<div" . $id . ' class="wp-block-group capa ' . esc_attr( $clases ) . '">' . $interior . "</div>\n<!-- /wp:group -->";
}
function pragui_demo_p( $texto, $clase = '', $grande = false ) {
	$attrs = array();
	if ( $clase ) {
		$attrs['className'] = $clase;
	}
	if ( $grande ) {
		$attrs['fontSize'] = 'large';
	}
	$css = trim( $clase . ( $grande ? ' has-large-font-size' : '' ) );
	return '<!-- wp:paragraph' . ( $attrs ? ' ' . wp_json_encode( $attrs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) : '' ) . " -->\n<p" . ( $css ? ' class="' . $css . '"' : '' ) . '>' . $texto . "</p>\n<!-- /wp:paragraph -->\n\n";
}
function pragui_demo_h( $nivel, $texto, $clase = '' ) {
	$attrs = array();
	if ( 2 !== $nivel ) {
		$attrs['level'] = $nivel;
	}
	if ( $clase ) {
		$attrs['className'] = $clase;
	}
	return '<!-- wp:heading' . ( $attrs ? ' ' . wp_json_encode( $attrs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) : '' ) . " -->\n<h$nivel class=\"wp-block-heading" . ( $clase ? ' ' . $clase : '' ) . "\">$texto</h$nivel>\n<!-- /wp:heading -->\n\n";
}
function pragui_demo_botones( $botones ) {
	$html = '';
	foreach ( $botones as $i => $b ) {
		$borde = ! empty( $b[2] );
		$html .= ( $i ? "\n\n" : '' ) . '<!-- wp:button' . ( $borde ? ' {"className":"is-style-outline"}' : '' ) . " -->\n<div class=\"wp-block-button" . ( $borde ? ' is-style-outline' : '' ) . '"><a class="wp-block-button__link wp-element-button" href="' . esc_url( $b[1] ) . '">' . $b[0] . "</a></div>\n<!-- /wp:button -->";
	}
	return "<!-- wp:buttons -->\n<div class=\"wp-block-buttons\">" . $html . "</div>\n<!-- /wp:buttons -->\n\n";
}

function pragui_demo_capas_contenido() {
	$c = array();

	$c[] = pragui_demo_capa(
		'forma-galaxia capa--portada capa--centro',
		pragui_demo_p( 'Astronomía × Computación × Ideas', 'capa-dato' )
		. pragui_demo_h( 1, 'ZAKIUMY', 'capa-gigante' )
		. pragui_demo_p( 'Soy Carlos Bustos, astrónomo e informático. Hoy creo software, experimento con ideas y desarrollo proyectos en el ecosistema ZK.', '', true )
		. pragui_demo_botones( array( array( 'Ver proyectos', '#proyectos' ), array( 'Escríbeme', '#contacto', true ) ) )
		. pragui_demo_p( 'Baja', 'capa-bajar' )
	);

	$c[] = pragui_demo_capa(
		'forma-cumulo capa--izquierda',
		pragui_demo_p( 'Astronomía, Universidad de Concepción, <strong>2018 a 2023</strong>', 'capa-dato' )
		. pragui_demo_h( 2, 'Empecé mirando el cielo' )
		. pragui_demo_p( 'Mi tesis usó simulaciones gravitacionales para responder una pregunta: ¿sobreviven las velocidades coherentes de las galaxias enanas ultracompactas cuando se fusionan los cúmulos estelares que las forman?', '', true )
		. pragui_demo_p( 'Lo que ves de fondo es eso: un núcleo denso y cúmulos a punto de caer en él. Entre 2020 y 2021 también hice divulgación con EDA y SciCat.' )
		. pragui_demo_botones( array( array( 'Leer la tesis (PDF)', 'https://zakiumy.com/assets/thesis.pdf', true ) ) ),
		'origen'
	);

	$c[] = pragui_demo_capa(
		'forma-reticula capa--derecha',
		pragui_demo_p( 'Ingeniería Civil Informática, Universidad del Bío-Bío, <strong>desde 2024</strong>', 'capa-dato' )
		. pragui_demo_h( 2, 'Ahora lo simulo en código' )
		. pragui_demo_p( 'Estudio informática y hago una pasantía en computación de alto rendimiento e IA en la Universidad de Chile.', '', true )
		. pragui_demo_p( 'Mi meta es juntar los dos mundos: computación científica en GPU para astrofísica. El bloque del fondo es eso, miles de hilos trabajando en paralelo.' ),
		'ahora'
	);

	$proyectos = array(
		array( 'ZKBusiness', 'https://zkb.zakiumy.com', 'En producción', true, 'Simulador educativo para aprender a invertir en las acciones del IPSA chileno.' ),
		array( 'ZKAcademy', 'https://academy.zakiumy.com', 'Próximamente', false, 'Plataforma de clases y contenido educativo.' ),
		array( 'FADE', '', 'En desarrollo', false, 'Traductor de lengua de señas a voz con IA. Dirijo el desarrollo de IA.' ),
		array( 'GRUBB', '', 'En desarrollo', false, 'Comunicación para una flota de robots: servidor TCP y paquetes UDP. Llevo la red y el sitio del grupo.' ),
		array( 'Tour Virtual UBB', '', 'En desarrollo', false, 'Elementos interactivos en Unity para recorrer la universidad, en un equipo de dos.' ),
		array( 'Clean Admin', 'https://github.com/javcaves/Grupo-9-ISW-', 'Completado', true, 'Aplicación web de administración de personal. Participé como desarrollador.' ),
	);
	$tarjetas = '';
	foreach ( $proyectos as $i => $p ) {
		list( $nombre, $url, $estado, $listo, $texto ) = $p;
		$titulo    = $url ? '<a href="' . esc_url( $url ) . '">' . $nombre . '</a>' : $nombre;
		$tarjetas .= ( $i ? "\n\n" : '' ) . '<!-- wp:group {"className":"capa-tarjeta","layout":{"type":"default"}} -->' . "\n" . '<div class="wp-block-group capa-tarjeta">'
			. pragui_demo_p( $estado, 'capa-estado' . ( $listo ? ' listo' : '' ) )
			. pragui_demo_h( 3, $titulo )
			. pragui_demo_p( $texto )
			. "</div>\n<!-- /wp:group -->";
	}
	$c[] = pragui_demo_capa(
		'forma-anillo',
		pragui_demo_h( 2, 'Proyectos' )
		. pragui_demo_p( 'Una órbita por proyecto: los míos, bajo la marca ZK, y los que hago en equipo.' )
		. '<!-- wp:group {"className":"capa-rejilla","layout":{"type":"default"}} -->' . "\n" . '<div class="wp-block-group capa-rejilla">' . $tarjetas . "</div>\n<!-- /wp:group -->",
		'proyectos'
	);

	$brillos = array(
		array( 1, 'Python', 'Ciencia, datos y prototipos' ),
		array( 1, 'Web con PERN', 'React, Node, PostgreSQL y TypeScript' ),
		array( 1, 'Django', 'Desarrollo web y APIs con Python' ),
		array( 2, 'C y C++', 'Sistemas y programación de alto rendimiento' ),
		array( 2, 'Inteligencia artificial', 'Modelos aplicados a problemas reales' ),
		array( 2, 'Ingeniería de software', 'Desarrollo de software a nivel empresarial' ),
		array( 2, 'Sistemas', 'Linux, redes y administración' ),
		array( 3, 'Simulaciones', 'Modelos científicos y computacionales' ),
		array( 3, 'GPU y CUDA', 'Cómputo paralelo en GPU' ),
	);
	$items = '';
	foreach ( $brillos as $i => $b ) {
		$items .= ( $i ? "\n\n" : '' ) . '<!-- wp:list-item {"className":"mag-' . $b[0] . '"} -->' . "\n" . '<li class="mag-' . $b[0] . '"><strong>' . esc_html( $b[1] ) . '</strong>' . esc_html( $b[2] ) . "</li>\n<!-- /wp:list-item -->";
	}
	$c[] = pragui_demo_capa(
		'forma-esfera capa--izquierda',
		pragui_demo_h( 2, 'Mis herramientas, por brillo' )
		. pragui_demo_p( 'Como con las estrellas: las más brillantes las uso todos los días, las medianas las estoy usando para construir y las tenues las estoy aprendiendo.' )
		. '<!-- wp:list {"className":"capa-brillos"} -->' . "\n" . '<ul class="wp-block-list capa-brillos">' . $items . "</ul>\n<!-- /wp:list -->",
		'sistema'
	);

	$c[] = pragui_demo_capa(
		'forma-estrellas capa--centro',
		pragui_demo_h( 2, 'Hablemos', 'capa-gigante' )
		. pragui_demo_p( 'Para proyectos, trabajo o una idea que quieras probar. Para clases y el laboratorio, escribe a zakiumylab@gmail.com.', '', true )
		. pragui_demo_botones( array( array( 'cbustosanriquez@gmail.com', 'mailto:cbustosanriquez@gmail.com' ), array( 'LinkedIn', 'https://www.linkedin.com/in/carlos-bustos-anriquez/', true ), array( 'GitHub', 'https://github.com/ZakiumyI', true ), array( 'Instagram', 'https://instagram.com/zakiumy.lab', true ) ) ),
		'contacto'
	);

	return "<!-- wp:pragui/capas -->\n" . implode( "\n\n", $c ) . "\n<!-- /wp:pragui/capas -->";
}
