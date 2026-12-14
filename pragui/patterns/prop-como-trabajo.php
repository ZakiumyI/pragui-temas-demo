<?php
/**
 * Title: Cómo trabajo (vender con una corredora)
 * Slug: pragui/prop-como-trabajo
 * Categories: pragui-propiedades
 * Description: Los pasos para vender una propiedad: tasación, preparación, visitas y firma.
 */
$pasos = array(
	array( 'Tasación', 'Visito tu propiedad y te propongo un precio con ventas reales de la zona.' ),
	array( 'Fotos y publicación', 'Fotos profesionales y aviso en los portales y en mis redes.' ),
	array( 'Visitas filtradas', 'Muestro la propiedad solo a personas con interés y financiamiento.' ),
	array( 'Promesa y escritura', 'Te acompaño en la negociación, la promesa y la firma en notaría.' ),
);
?>
<!-- wp:group {"anchor":"como-trabajo","align":"full","className":"seccion prop-pasos","layout":{"type":"constrained"}} -->
<div id="como-trabajo" class="wp-block-group alignfull seccion prop-pasos"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">Cómo vendo tu propiedad</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"align":"wide","className":"psico-intro"} -->
<p class="alignwide psico-intro">Mi comisión es de [2% + IVA] y la pagas solo cuando tu propiedad se vende.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"align":"wide","layout":{"type":"grid","columnCount":4,"minimumColumnWidth":"13rem"}} -->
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
