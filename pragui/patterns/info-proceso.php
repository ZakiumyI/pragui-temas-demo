<?php
/**
 * Title: De la visita a la escritura (pasos)
 * Slug: pragui/info-proceso
 * Categories: pragui-informacion
 * Description: Los pasos de una compra, en una franja de color.
 */
$pasos = array(
	array( 'Visita', 'Conoces la casa conmigo y resuelvo tus dudas en el lugar.' ),
	array( 'Documentos', 'Te digo exactamente qué papeles reunir y te ayudo a juntarlos.' ),
	array( 'Subsidio y crédito', 'Te oriento en la postulación al subsidio y en el crédito hipotecario.' ),
	array( 'Estudio de títulos', 'Revisamos que la propiedad esté en regla antes de firmar.' ),
	array( 'Escritura', 'Firmas y recibes tu casa.' ),
);
?>
<!-- wp:group {"anchor":"proceso","align":"full","backgroundColor":"acento","textColor":"acento-texto","className":"seccion info-proceso","layout":{"type":"constrained"}} -->
<div id="proceso" class="wp-block-group alignfull seccion info-proceso has-acento-texto-color has-acento-background-color has-text-color has-background"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">De la visita a la escritura</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"align":"wide","className":"info-proceso-intro"} -->
<p class="alignwide info-proceso-intro">Comprar una casa tiene varios pasos. Yo me encargo de que avancen sin trabas.</p>
<!-- /wp:paragraph -->

<!-- wp:list {"ordered":true,"align":"wide","className":"info-pasos"} -->
<ol class="wp-block-list alignwide info-pasos"><?php foreach ( $pasos as $i => $p ) : ?><?php echo $i ? "\n\n" : ''; ?><!-- wp:list-item -->
<li><strong><?php echo esc_html( $p[0] ); ?></strong> <?php echo esc_html( $p[1] ); ?></li>
<!-- /wp:list-item --><?php endforeach; ?></ol>
<!-- /wp:list --></div>
<!-- /wp:group -->
