<?php
/**
 * Title: Portada de tienda
 * Slug: pragui/tienda-portada
 * Categories: pragui-portada
 * Description: Titular, frase y botones a la izquierda; tres fotos de productos a la derecha.
 */
$tienda = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
?>
<!-- wp:group {"align":"full","className":"seccion hero hero-tienda","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion hero hero-tienda"><!-- wp:columns {"verticalAlignment":"center","align":"wide"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"42%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:42%"><!-- wp:paragraph {"className":"hero-dato"} -->
<p class="hero-dato">Nueva temporada</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Ropa simple, hecha para durar.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Algodón, lino y lana de talleres pequeños de Santiago. Elige tu talla y color, y coordinamos el resto por WhatsApp.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $tienda ); ?>">Ver la tienda</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#como-comprar">Cómo comprar</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"58%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:58%"><!-- wp:group {"className":"collage","layout":{"type":"default"}} -->
<div class="wp-block-group collage"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"collage-1"} -->
<figure class="wp-block-image size-large collage-1"><img src="<?php echo pragui_img( 'tienda-3.webp' ); ?>" alt="Jeans de tiro alto, mezclilla clara"/></figure>
<!-- /wp:image -->

<!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"collage-2"} -->
<figure class="wp-block-image size-large collage-2"><img src="<?php echo pragui_img( 'tienda-1.webp' ); ?>" alt="Polerón canguro verde oliva"/></figure>
<!-- /wp:image -->

<!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"collage-3"} -->
<figure class="wp-block-image size-large collage-3"><img src="<?php echo pragui_img( 'tienda-2.webp' ); ?>" alt="Polera terracota con constelaciones"/></figure>
<!-- /wp:image --></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
