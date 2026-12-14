<?php
/**
 * Title: Cómo es empezar (pasos)
 * Slug: pragui/psico-pasos
 * Categories: pragui-salud
 * Description: Los tres pasos para empezar: reservar, primera sesión y acordar cómo seguir.
 */
$pasos = array(
	array( 'Reservas tu hora', 'Eliges el día y la hora aquí mismo, presencial u online. Te llega un correo con todo.' ),
	array( 'Primera sesión', 'Nos conocemos, me cuentas qué te trae y te explico cómo trabajo. Puedes preguntar lo que quieras.' ),
	array( 'Acordamos cómo seguir', 'Definimos juntos la frecuencia (habitualmente semanal) y qué te gustaría lograr.' ),
);
?>
<!-- wp:group {"anchor":"como-trabajo","align":"full","className":"seccion psico-pasos","layout":{"type":"constrained"}} -->
<div id="como-trabajo" class="wp-block-group alignfull seccion psico-pasos"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">Cómo es empezar</h2>
<!-- /wp:heading -->

<!-- wp:group {"align":"wide","layout":{"type":"grid","columnCount":3,"minimumColumnWidth":"15rem"}} -->
<div class="wp-block-group alignwide"><?php foreach ( $pasos as $i => $p ) : ?><!-- wp:group {"className":"paso","layout":{"type":"default"}} -->
<div class="wp-block-group paso"><!-- wp:paragraph {"className":"paso-num"} -->
<p class="paso-num"><?php echo (int) $i + 1; ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $p[0] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $p[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --><?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
