<?php
/**
 * Title: Lo más pedido (tarjetas con foto)
 * Slug: pragui/carta-tarjetas
 * Categories: pragui-carta
 * Description: Productos destacados en tarjetas con foto, precio y botón a la carta completa.
 */
?>
<!-- wp:group {"align":"full","backgroundColor":"suave","className":"seccion carta-tarjetas","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion carta-tarjetas has-suave-background-color has-background"><!-- wp:group {"align":"wide","layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between","verticalAlignment":"bottom"}} -->
<div class="wp-block-group alignwide"><!-- wp:heading -->
<h2 class="wp-block-heading">Lo más pedido</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><a href="<?php echo esc_url( home_url( '/carta/' ) ); ?>">Ver la carta completa</a></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:group {"align":"wide","layout":{"type":"grid","minimumColumnWidth":"14rem"}} -->
<div class="wp-block-group alignwide"><?php
foreach ( pragui_carta_destacados() as $item ) {
	echo pragui_bloques_tarjeta( $item ); // phpcs:ignore
}
?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
