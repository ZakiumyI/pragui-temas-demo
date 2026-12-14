<?php
/**
 * Title: Portada de información (foto, quién eres y dónde trabajas)
 * Slug: pragui/info-portada
 * Categories: pragui-informacion, pragui-portada
 * Description: Frase principal, botones de WhatsApp y de lo que ofreces, foto tuya y las zonas donde trabajas.
 */
?>
<!-- wp:group {"align":"full","className":"seccion hero info-portada","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion hero info-portada"><!-- wp:columns {"verticalAlignment":"center","align":"wide","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|60"}}}} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"57%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:57%"><!-- wp:paragraph {"className":"hero-dato"} -->
<p class="hero-dato">Corredora de propiedades en la Región de Valparaíso</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Tu casa en la costa, con alguien que conoce cada trámite.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Vendo casas en Valparaíso, Viña del Mar, Concón y Quilpué. Te acompaño desde la primera visita hasta la firma de la escritura, incluidos el subsidio y el crédito hipotecario.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://wa.me/56900000000">Escribir por WhatsApp</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#propiedades">Ver casas en venta</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->

<!-- wp:paragraph {"className":"info-desde"} -->
<p class="info-desde"><strong>Desde [1998]</strong> en el rubro inmobiliario de la zona</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"43%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:43%"><!-- wp:group {"className":"info-retrato","layout":{"type":"default"}} -->
<div class="wp-block-group info-retrato"><!-- wp:image {"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="<?php echo esc_url( get_option( 'pragui_demo_info_foto' ) && function_exists( 'pragui_demo_url_foto' ) ? pragui_demo_url_foto( get_option( 'pragui_demo_info_foto' ) ) : pragui_img( 'retrato-ejemplo.webp' ) ); ?>" alt="Tu foto"/></figure>
<!-- /wp:image -->

<!-- wp:group {"className":"info-zonas","layout":{"type":"default"}} -->
<div class="wp-block-group info-zonas"><!-- wp:paragraph -->
<p>Trabajo en</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li>Valparaíso</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Viña del Mar</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Concón</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Quilpué</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
