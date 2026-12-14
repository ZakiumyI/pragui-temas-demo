<?php
/**
 * Title: Testimonios de clientes
 * Slug: pragui/info-testimonios
 * Categories: pragui-informacion
 * Description: Dos opiniones de clientes, con su nombre y qué hicieron contigo.
 */
$t = array(
	array( 'Marcela vendió la casa de mis papás en menos de dos meses. Nos explicó cada paso, respondía el teléfono a cualquier hora y nunca nos presionó para bajar el precio.', '[Nombre de cliente]', 'vendió su casa en Quilpué' ),
	array( 'Era nuestra primera casa y no entendíamos nada del subsidio. Marcela nos ordenó los papeles, habló con el banco y en seis semanas estábamos firmando.', '[Nombre de cliente]', 'compró su casa en Viña del Mar' ),
);
?>
<!-- wp:group {"align":"full","backgroundColor":"suave","className":"seccion info-testimonios","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion info-testimonios has-suave-background-color has-background"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">Lo que dicen quienes compraron y vendieron conmigo</h2>
<!-- /wp:heading -->

<!-- wp:columns {"align":"wide","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns alignwide"><?php foreach ( $t as $i => $x ) : ?><?php echo $i ? "\n\n" : ''; ?><!-- wp:column -->
<div class="wp-block-column"><!-- wp:quote {"className":"info-cita"} -->
<blockquote class="wp-block-quote info-cita"><!-- wp:paragraph -->
<p><?php echo esc_html( $x[0] ); ?></p>
<!-- /wp:paragraph --><cite><strong><?php echo esc_html( $x[1] ); ?></strong>, <?php echo esc_html( $x[2] ); ?></cite></blockquote>
<!-- /wp:quote --></div>
<!-- /wp:column --><?php endforeach; ?></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
