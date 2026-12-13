<?php
/**
 * Title: Galería en mosaico
 * Slug: pragui/galeria-mosaico
 * Categories: pragui-galeria
 * Description: Fotos de distintos tamaños, estilo revista.
 */
?>
<!-- wp:group {"align":"full","className":"seccion galeria","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion galeria"><!-- wp:heading {"align":"wide"} -->
<h2 class="wp-block-heading alignwide">El local</h2>
<!-- /wp:heading -->

<!-- wp:gallery {"linkTo":"none","align":"wide","className":"galeria-mosaico"} -->
<figure class="wp-block-gallery alignwide has-nested-images columns-default is-cropped galeria-mosaico"><!-- wp:image {"lightbox":{"enabled":true},"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo pragui_img( 'galeria-1.jpg' ); ?>" alt="La barra por la mañana"/></figure>
<!-- /wp:image -->

<!-- wp:image {"lightbox":{"enabled":true},"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo pragui_img( 'galeria-2.jpg' ); ?>" alt="Capuchino con arte latte"/></figure>
<!-- /wp:image -->

<!-- wp:image {"lightbox":{"enabled":true},"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo pragui_img( 'galeria-3.jpg' ); ?>" alt="Vitrina de pastelería"/></figure>
<!-- /wp:image -->

<!-- wp:image {"lightbox":{"enabled":true},"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo pragui_img( 'galeria-4.jpg' ); ?>" alt="Mesas junto a la ventana"/></figure>
<!-- /wp:image -->

<!-- wp:image {"lightbox":{"enabled":true},"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo pragui_img( 'galeria-5.jpg' ); ?>" alt="Granos recién tostados"/></figure>
<!-- /wp:image -->

<!-- wp:image {"lightbox":{"enabled":true},"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo pragui_img( 'galeria-6.jpg' ); ?>" alt="Croissants recién horneados"/></figure>
<!-- /wp:image -->

</figure>
<!-- /wp:gallery --></div>
<!-- /wp:group -->
