<?php
/**
 * Title: Ubicación y horario
 * Slug: pragui/ubicacion
 * Categories: pragui-contacto
 * Description: Dirección, horario, botones a Google Maps y WhatsApp, y el mapa.
 */
$lugar = 'Estación Central, Santiago, Chile';
?>
<!-- wp:group {"anchor":"ubicacion","align":"full","backgroundColor":"suave","className":"seccion ubicacion","layout":{"type":"constrained"}} -->
<div id="ubicacion" class="wp-block-group alignfull seccion ubicacion has-suave-background-color has-background"><!-- wp:columns {"verticalAlignment":"center","align":"wide"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:heading -->
<h2 class="wp-block-heading">Cómo llegar</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Frente a la salida norte del metro Estación Central.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"className":"horario","layout":{"type":"default"}} -->
<div class="wp-block-group horario"><!-- wp:paragraph -->
<p><span>Lunes a viernes</span> <strong>8:00 a 20:00</strong></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><span>Sábado</span> <strong>9:00 a 18:00</strong></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><span>Domingo</span> <strong>Cerrado</strong></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://www.google.com/maps/search/?api=1&amp;query=<?php echo rawurlencode( $lugar ); ?>" target="_blank" rel="noreferrer noopener">Abrir en Google Maps</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="https://wa.me/56900000000" target="_blank" rel="noreferrer noopener">Escribir por WhatsApp</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center"} -->
<div class="wp-block-column is-vertically-aligned-center"><!-- wp:html -->
<div class="mapa-marco"><iframe src="https://maps.google.com/maps?q=<?php echo rawurlencode( $lugar ); ?>&amp;z=15&amp;output=embed" loading="lazy" title="Mapa de cómo llegar" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
<!-- /wp:html --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
