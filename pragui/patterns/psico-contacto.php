<?php
/**
 * Title: Consulta y contacto
 * Slug: pragui/psico-contacto
 * Categories: pragui-salud, pragui-contacto
 * Description: Dirección, horario de atención, WhatsApp, correo y mapa.
 */
$lugar = 'Metro Pedro de Valdivia, Providencia, Santiago, Chile';
?>
<!-- wp:group {"anchor":"contacto","align":"full","className":"seccion ubicacion psico-contacto","layout":{"type":"constrained"}} -->
<div id="contacto" class="wp-block-group alignfull seccion ubicacion psico-contacto"><!-- wp:columns {"verticalAlignment":"top","align":"wide","style":{"spacing":{"blockGap":{"left":"var:preset|spacing|50"}}}} -->
<div class="wp-block-columns alignwide are-vertically-aligned-top"><!-- wp:column {"verticalAlignment":"top","width":"42%"} -->
<div class="wp-block-column is-vertically-aligned-top" style="flex-basis:42%"><!-- wp:heading -->
<h2 class="wp-block-heading">Consulta</h2>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Av. Providencia 2133, oficina 604, Providencia.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"className":"horario","layout":{"type":"default"}} -->
<div class="wp-block-group horario"><!-- wp:paragraph -->
<p><span>Lunes, martes y jueves</span> <strong>9:00 a 19:00</strong></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><span>Miércoles</span> <strong>15:00 a 20:00</strong></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><span>Viernes</span> <strong>9:00 a 14:00</strong></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:paragraph -->
<p>¿Tienes dudas antes de reservar? Escríbeme por <a href="https://wa.me/56900000000">WhatsApp</a> o a <a href="mailto:hola@example.com">hola@example.com</a>. Respondo de lunes a viernes.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"top","width":"58%"} -->
<div class="wp-block-column is-vertically-aligned-top" style="flex-basis:58%"><!-- wp:html -->
<div class="mapa-marco"><iframe src="https://maps.google.com/maps?q=<?php echo rawurlencode( $lugar ); ?>&amp;z=15&amp;output=embed" loading="lazy" title="Mapa de la consulta" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
<!-- /wp:html --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
