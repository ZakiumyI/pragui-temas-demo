<?php
/**
 * Title: Carta en lista
 * Slug: pragui/carta-lista
 * Categories: pragui-carta
 * Description: La carta completa como en un menú impreso: nombre, puntos y precio.
 */
?>
<!-- wp:group {"anchor":"carta","align":"full","className":"seccion carta-lista","layout":{"type":"constrained","contentSize":"680px"}} -->
<div id="carta" class="wp-block-group alignfull seccion carta-lista"><!-- wp:heading -->
<h2 class="wp-block-heading">La carta</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"textColor":"apagado"} -->
<p class="has-apagado-color has-text-color">Precios con IVA incluido. Pregunta por la leche vegetal y las opciones sin gluten.</p>
<!-- /wp:paragraph -->

<?php
foreach ( pragui_carta_demo() as $categoria => $items ) {
	echo pragui_bloques_categoria( $categoria, $items ); // phpcs:ignore
}
?>
</div>
<!-- /wp:group -->
