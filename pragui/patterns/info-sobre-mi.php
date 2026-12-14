<?php
/**
 * Title: Sobre mí con trayectoria
 * Slug: pragui/info-sobre-mi
 * Categories: pragui-informacion
 * Description: Quién eres en dos párrafos y tu trayectoria año a año.
 */
$hitos = array(
	array( '[1998 – 2007]', '[Cooperativa de vivienda]', 'Postulación a subsidios, créditos hipotecarios y venta en terreno.' ),
	array( '[2007 – 2010]', '[Gestora inmobiliaria]', 'Subsidios, créditos y venta.' ),
	array( '[2010 – 2021]', '[Inmobiliaria]', 'Procuradora: estudios de títulos, subsidios y créditos hipotecarios.' ),
	array( 'Hoy', 'Corredora de propiedades', 'Con curso de corretaje de propiedades.' ),
);
?>
<!-- wp:group {"anchor":"sobre","align":"full","className":"seccion info-sobre","layout":{"type":"constrained"}} -->
<div id="sobre" class="wp-block-group alignfull seccion info-sobre"><!-- wp:columns {"align":"wide","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|60"}}}} -->
<div class="wp-block-columns alignwide"><!-- wp:column {"width":"50%"} -->
<div class="wp-block-column" style="flex-basis:50%"><!-- wp:heading -->
<h2 class="wp-block-heading">Soy Marcela, de Valparaíso</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Llevo más de 25 años trabajando en el rubro inmobiliario de la zona.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Pasé más de una década como procuradora en una inmobiliaria, a cargo de estudios de títulos, subsidios y créditos hipotecarios, y antes gestioné ventas y postulaciones en cooperativas de vivienda.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Esa experiencia es la que hoy pongo al servicio de quienes compran o venden: conozco los trámites por dentro, sé qué documentos pide cada banco y tengo contactos que ayudan a que todo avance más rápido.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"50%"} -->
<div class="wp-block-column" style="flex-basis:50%"><!-- wp:group {"className":"info-trayectoria","layout":{"type":"default"}} -->
<div class="wp-block-group info-trayectoria"><?php foreach ( $hitos as $i => $h ) : ?><?php echo $i ? "\n\n" : ''; ?><!-- wp:group {"className":"hito","layout":{"type":"default"}} -->
<div class="wp-block-group hito"><!-- wp:paragraph {"className":"hito-anio"} -->
<p class="hito-anio"><?php echo esc_html( $h[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $h[1] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $h[2] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --><?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
