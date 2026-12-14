<?php
/**
 * Title: Portada de consulta (con foto y próxima hora)
 * Slug: pragui/psico-portada
 * Categories: pragui-salud, pragui-portada
 * Description: Quién eres, qué ofreces, botón para agendar y la próxima hora libre de la agenda.
 */
?>
<!-- wp:group {"align":"full","className":"seccion hero psico-portada","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull seccion hero psico-portada"><!-- wp:columns {"verticalAlignment":"center","align":"wide","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"56%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:56%"><!-- wp:paragraph {"className":"hero-dato"} -->
<p class="hero-dato">Psicóloga clínica de adultos, en Providencia y online</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Un espacio para hablar con calma de lo que te pesa.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Acompaño a personas que viven ansiedad, cansancio emocional, duelos o momentos de cambio. Sin apuro y a tu ritmo.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="#agendar">Agendar una hora</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="#como-trabajo">Cómo trabajo</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->

<!-- wp:pragui/proxima-hora /--></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"44%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:44%"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"hero-foto"} -->
<figure class="wp-block-image size-large hero-foto"><img src="<?php echo pragui_img( 'psicologa.webp' ); ?>" alt="Valentina Soto en su consulta"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
