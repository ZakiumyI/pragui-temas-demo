<?php
/**
 * Title: Portada de tienda
 * Slug: pragui/tienda-portada
 * Categories: pragui-portada
 * Description: Titular, frase, botón a la tienda y aviso de cómo se compra.
 */
?>
<!-- wp:group {"align":"full","className":"seccion hero","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion hero"><!-- wp:columns {"verticalAlignment":"center","align":"wide"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"46%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:46%"><!-- wp:paragraph {"className":"hero-dato"} -->
<p class="hero-dato">Despacho a todo Chile y retiro en Providencia</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Ropa simple, hecha para durar.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Elige tu talla y color, y envíanos el pedido por WhatsApp. Te respondemos el mismo día.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/tienda/' ) ); ?>">Ver la tienda</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#como-comprar">Cómo comprar</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"54%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:54%"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"hero-foto"} -->
<figure class="wp-block-image size-large hero-foto"><img src="<?php echo pragui_img( 'tienda-portada.webp' ); ?>" alt="Polera terracota, polerón verde oliva y jeans claros"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
