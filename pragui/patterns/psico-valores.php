<?php
/**
 * Title: Modalidad y valores
 * Slug: pragui/psico-valores
 * Categories: pragui-salud
 * Description: Valores de cada atención (se toman de la agenda si está activa), presencial u online y reembolso.
 */
$servicios = function_exists( 'pragui_agenda_servicios' ) ? pragui_agenda_servicios() : array();
if ( ! $servicios ) {
	$servicios = array(
		array( 'nombre' => 'Sesión de psicoterapia', 'minutos' => 50, 'precio' => 38000, 'descripcion' => 'Adultos desde los 18 años.' ),
		array( 'nombre' => 'Primera entrevista', 'minutos' => 50, 'precio' => 30000, 'descripcion' => 'Para conocernos y ver si este espacio te sirve.' ),
	);
}
?>
<!-- wp:group {"anchor":"valores","align":"full","className":"seccion psico-valores","layout":{"type":"constrained"}} -->
<div id="valores" class="wp-block-group alignfull seccion psico-valores"><!-- wp:columns {"align":"wide","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns alignwide"><!-- wp:column {"width":"38%"} -->
<div class="wp-block-column" style="flex-basis:38%"><!-- wp:heading -->
<h2 class="wp-block-heading">Modalidad y valores</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Atiendo de forma particular. Al final de cada sesión te entrego boleta de honorarios para que pidas reembolso en tu Isapre o seguro complementario.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"width":"62%"} -->
<div class="wp-block-column" style="flex-basis:62%"><?php foreach ( $servicios as $s ) : ?><!-- wp:group {"className":"valor","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between","verticalAlignment":"top"}} -->
<div class="wp-block-group valor"><!-- wp:group {"layout":{"type":"default"}} -->
<div class="wp-block-group"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $s['nombre'] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"valor-desc"} -->
<p class="valor-desc"><?php echo esc_html( trim( $s['minutos'] . ' minutos. ' . $s['descripcion'] ) ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:paragraph {"className":"valor-precio"} -->
<p class="valor-precio">$<?php echo esc_html( number_format( (int) $s['precio'], 0, ',', '.' ) ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --><?php endforeach; ?>

<!-- wp:columns {"className":"modalidades"} -->
<div class="wp-block-columns modalidades"><!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Presencial</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>En Providencia, a dos cuadras del metro Pedro de Valdivia. Consulta tranquila, con acceso por ascensor.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Online</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Por videollamada, desde cualquier lugar de Chile o del extranjero. Solo necesitas un lugar privado y buena conexión.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
