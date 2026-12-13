<?php
/**
 * Title: Portada con foto
 * Slug: pragui/hero
 * Categories: pragui-portada
 * Description: Titular, frase corta, botones a la carta y a la ubicación, y una foto.
 */
?>
<!-- wp:group {"align":"full","className":"seccion hero","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion hero"><!-- wp:columns {"verticalAlignment":"center","align":"wide"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"52%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:52%"><!-- wp:paragraph {"className":"hero-dato"} -->
<p class="hero-dato">Lunes a sábado, desde las 8:00</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Tu parada antes del tren.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Café de especialidad, pan horneado cada mañana y algo rico para el camino, a pasos de la estación.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/carta/' ) ); ?>">Ver la carta</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#ubicacion">Cómo llegar</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"48%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:48%"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"hero-foto"} -->
<figure class="wp-block-image size-large hero-foto"><img src="<?php echo pragui_img( 'hero.jpg' ); ?>" alt="Capuchino servido en la barra"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
