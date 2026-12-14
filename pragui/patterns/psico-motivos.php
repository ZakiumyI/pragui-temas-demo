<?php
/**
 * Title: En qué te puedo acompañar
 * Slug: pragui/psico-motivos
 * Categories: pragui-salud
 * Description: Motivos de consulta, cada uno con una frase corta.
 */
$motivos = array(
	array( 'Ansiedad y estrés', 'Cuando la cabeza no para, cuesta dormir o todo se siente urgente.' ),
	array( 'Ánimo bajo', 'Desgano, tristeza que no se va o la sensación de estar en piloto automático.' ),
	array( 'Duelos y pérdidas', 'La muerte de alguien cercano, una separación o el fin de una etapa.' ),
	array( 'Relaciones', 'Conflictos que se repiten con la pareja, la familia o en el trabajo.' ),
	array( 'Cambios de vida', 'Un cambio de ciudad, de trabajo, ser mamá o papá, o no saber qué sigue.' ),
	array( 'Autoestima', 'La voz interna que exige demasiado o que nunca queda conforme.' ),
);
?>
<!-- wp:group {"anchor":"atencion","align":"full","backgroundColor":"suave","className":"seccion psico-motivos","layout":{"type":"constrained"}} -->
<div id="atencion" class="wp-block-group alignfull seccion psico-motivos has-suave-background-color has-background"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">En qué te puedo acompañar</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"align":"wide","className":"psico-intro"} -->
<p class="alignwide psico-intro">No necesitas tener claro qué te pasa para pedir hora. Estos son algunos de los motivos más frecuentes de consulta.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","className":"motivos","layout":{"type":"grid","columnCount":3,"minimumColumnWidth":"16rem"}} -->
<div class="wp-block-group alignwide motivos"><?php foreach ( $motivos as $m ) : ?><!-- wp:group {"className":"motivo","layout":{"type":"default"}} -->
<div class="wp-block-group motivo"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $m[0] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $m[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --><?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
