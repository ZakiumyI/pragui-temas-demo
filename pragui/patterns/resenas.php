<?php
/**
 * Title: Reseñas de clientes
 * Slug: pragui/resenas
 * Categories: pragui-confianza
 * Description: Tres reseñas con estrellas. Reemplázalas por reseñas reales de tus clientes.
 */
$resenas = array(
	array( 'El capuchino más rico de la zona y te lo tienen listo en dos minutos. Mi parada fija antes del trabajo.', 'Daniela R.' ),
	array( 'Los croissants salen calentitos a las 8. La atención es muy buena y el local es tranquilo para trabajar.', 'Matías G.' ),
	array( 'Pedí la tostada con palta y huevo y llegué feliz a la oficina. Buen precio para lo que es.', 'Francisca L.' ),
);
?>
<!-- wp:group {"align":"full","className":"seccion resenas","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion resenas"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">Lo que dicen</h2>
<!-- /wp:heading -->

<!-- wp:group {"align":"wide","layout":{"type":"grid","columnCount":3,"minimumColumnWidth":"16rem"}} -->
<div class="wp-block-group alignwide"><?php foreach ( $resenas as $r ) : ?><!-- wp:group {"className":"resena","layout":{"type":"constrained"}} -->
<div class="wp-block-group resena"><!-- wp:paragraph {"className":"estrellas"} -->
<p class="estrellas">★★★★★</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><?php echo esc_html( $r[0] ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"autor"} -->
<p class="autor"><?php echo esc_html( $r[1] ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<?php endforeach; ?></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
