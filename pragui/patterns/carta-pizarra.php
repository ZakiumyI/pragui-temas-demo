<?php
/**
 * Title: Carta en pizarra
 * Slug: pragui/carta-pizarra
 * Categories: pragui-carta
 * Description: La carta sobre una pizarra, en dos columnas.
 */
$carta = pragui_carta_demo();
$cats  = array_keys( $carta );
?>
<!-- wp:group {"align":"full","className":"seccion carta-pizarra","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion carta-pizarra"><!-- wp:group {"align":"wide","className":"pizarra","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide pizarra"><!-- wp:heading {"textAlign":"center"} -->
<h2 class="wp-block-heading has-text-align-center">Hoy en la barra</h2>
<!-- /wp:heading -->

<!-- wp:columns {"align":"wide"} -->
<div class="wp-block-columns alignwide"><!-- wp:column -->
<div class="wp-block-column"><?php echo pragui_bloques_categoria( $cats[0], $carta[ $cats[0] ] ); // phpcs:ignore ?></div>
<!-- /wp:column -->

<!-- wp:column -->
<div class="wp-block-column"><?php
echo pragui_bloques_categoria( $cats[1], $carta[ $cats[1] ] ); // phpcs:ignore
echo pragui_bloques_categoria( $cats[2], $carta[ $cats[2] ] ); // phpcs:ignore
?></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
