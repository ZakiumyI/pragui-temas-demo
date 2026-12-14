<?php
/**
 * Title: Recorrido de la consulta (película, premium)
 * Slug: pragui/psico-recorrido
 * Categories: pragui-salud
 * Description: La página como un recorrido por un paisaje 3D: portada, sobre mí, en qué acompaño, cómo es empezar, valores y, al final del camino, la agenda. Necesita los plugins Pragui · Calma y Pragui · Agenda de horas.
 */
$servicios = function_exists( 'pragui_agenda_servicios' ) ? pragui_agenda_servicios() : array();
if ( ! $servicios ) {
	$servicios = array(
		array( 'nombre' => 'Sesión de psicoterapia', 'minutos' => 50, 'precio' => 38000, 'descripcion' => 'Adultos desde los 18 años.' ),
		array( 'nombre' => 'Primera entrevista', 'minutos' => 50, 'precio' => 30000, 'descripcion' => 'Para conocernos y ver si este espacio te sirve.' ),
	);
}
$motivos = array(
	array( 'Ansiedad y estrés.', 'Cuando la cabeza no para, cuesta dormir o todo se siente urgente.' ),
	array( 'Ánimo bajo.', 'Desgano, tristeza que no se va o la sensación de estar en piloto automático.' ),
	array( 'Duelos y pérdidas.', 'La muerte de alguien cercano, una separación o el fin de una etapa.' ),
	array( 'Relaciones.', 'Conflictos que se repiten con la pareja, la familia o en el trabajo.' ),
	array( 'Cambios de vida.', 'Un cambio de ciudad o de trabajo, ser mamá o papá, o no saber qué sigue.' ),
	array( 'Autoestima.', 'La voz interna que exige demasiado o que nunca queda conforme.' ),
);
$pasos   = array(
	array( 'Reservas tu hora.', 'Al final de este camino eliges el día y la hora, presencial u online.' ),
	array( 'Primera sesión.', 'Nos conocemos, me cuentas qué te trae y te explico cómo trabajo.' ),
	array( 'Acordamos cómo seguir.', 'Definimos juntos la frecuencia, habitualmente semanal, y qué te gustaría lograr.' ),
);
?>
<!-- wp:pragui/recorrido -->
<!-- wp:group {"className":"capitulo capitulo--portada","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo capitulo--portada"><!-- wp:group {"className":"capitulo-panel","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel"><!-- wp:paragraph {"className":"hero-dato"} -->
<p class="hero-dato">Valentina Soto, psicóloga clínica de adultos</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">A veces cuesta ver el camino. Lo recorremos juntos.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Terapia para la ansiedad, el cansancio emocional, los duelos y los momentos de cambio. En Providencia y online.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"capitulo-seguir"} -->
<p class="capitulo-seguir">Baja para empezar el recorrido</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"anchor":"sobre-mi","className":"capitulo","layout":{"type":"default"}} -->
<div id="sobre-mi" class="wp-block-group capitulo"><!-- wp:group {"className":"capitulo-panel","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel"><!-- wp:image {"sizeSlug":"large","linkDestination":"none","className":"capitulo-foto"} -->
<figure class="wp-block-image size-large capitulo-foto"><img src="<?php echo pragui_img( 'psicologa.webp' ); ?>" alt="Valentina Soto en su consulta"/></figure>
<!-- /wp:image -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Sobre mí</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Soy Valentina Soto, psicóloga clínica. Hace diez años acompaño a adultos en terapia individual, desde un enfoque integrativo que mira tanto lo que te pasa hoy como tu historia.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Me importa que la terapia sea un lugar donde puedas decir las cosas como son, sin sentirte juzgada o juzgado.</p>
<!-- /wp:paragraph -->

<!-- wp:list {"className":"credenciales"} -->
<ul class="wp-block-list credenciales"><!-- wp:list-item -->
<li>Psicóloga, Universidad de Chile</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Magíster en Psicología Clínica de Adultos</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"anchor":"atencion","className":"capitulo capitulo--derecha","layout":{"type":"default"}} -->
<div id="atencion" class="wp-block-group capitulo capitulo--derecha"><!-- wp:group {"className":"capitulo-panel","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel"><!-- wp:heading -->
<h2 class="wp-block-heading">En qué te puedo acompañar</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>No necesitas tener claro qué te pasa para pedir hora. Estos son algunos motivos frecuentes de consulta:</p>
<!-- /wp:paragraph -->

<!-- wp:list -->
<ul class="wp-block-list"><?php foreach ( $motivos as $i => $m ) : ?><?php echo $i ? "\n\n" : ''; ?><!-- wp:list-item -->
<li><strong><?php echo esc_html( $m[0] ); ?></strong> <?php echo esc_html( $m[1] ); ?></li>
<!-- /wp:list-item --><?php endforeach; ?></ul>
<!-- /wp:list --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"anchor":"como-trabajo","className":"capitulo","layout":{"type":"default"}} -->
<div id="como-trabajo" class="wp-block-group capitulo"><!-- wp:group {"className":"capitulo-panel","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel"><!-- wp:heading -->
<h2 class="wp-block-heading">Cómo es empezar</h2>
<!-- /wp:heading -->

<!-- wp:list {"ordered":true} -->
<ol class="wp-block-list"><?php foreach ( $pasos as $i => $p ) : ?><?php echo $i ? "\n\n" : ''; ?><!-- wp:list-item -->
<li><strong><?php echo esc_html( $p[0] ); ?></strong> <?php echo esc_html( $p[1] ); ?></li>
<!-- /wp:list-item --><?php endforeach; ?></ol>
<!-- /wp:list -->

<!-- wp:paragraph -->
<p>Puedes terminar el proceso cuando lo decidas. Lo vamos revisando juntos.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"anchor":"valores","className":"capitulo capitulo--derecha","layout":{"type":"default"}} -->
<div id="valores" class="wp-block-group capitulo capitulo--derecha"><!-- wp:group {"className":"capitulo-panel psico-valores","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel psico-valores"><!-- wp:heading -->
<h2 class="wp-block-heading">Modalidad y valores</h2>
<!-- /wp:heading --><?php foreach ( $servicios as $s ) : ?>

<!-- wp:group {"className":"valor","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between","verticalAlignment":"top"}} -->
<div class="wp-block-group valor"><!-- wp:group {"layout":{"type":"default"}} -->
<div class="wp-block-group"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading"><?php echo esc_html( $s['nombre'] ); ?></h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"className":"valor-desc"} -->
<p class="valor-desc"><?php echo esc_html( trim( $s['minutos'] . ' minutos. ' . $s['descripcion'] ) ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:paragraph {"className":"valor-precio"} -->
<p class="valor-precio">$<?php echo esc_html( number_format( (int) $s['precio'], 0, ',', '.' ) ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --><?php endforeach; ?>

<!-- wp:paragraph -->
<p>Presencial en Providencia, a dos cuadras del metro Pedro de Valdivia, u online por videollamada. Entrego boleta de honorarios para reembolso en Isapre o seguro complementario.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"capitulo capitulo--portada capitulo--llegada","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo capitulo--portada capitulo--llegada"><!-- wp:group {"className":"capitulo-panel","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel"><!-- wp:heading -->
<h2 class="wp-block-heading">Al final del camino, la consulta.</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Un lugar tranquilo para conversar. Cuando quieras, aquí abajo eliges tu hora.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->

<!-- wp:group {"className":"capitulo capitulo--ancho","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo capitulo--ancho"><!-- wp:group {"className":"capitulo-panel","layout":{"type":"default"}} -->
<div class="wp-block-group capitulo-panel"><!-- wp:heading -->
<h2 class="wp-block-heading">Agenda tu hora</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Llegaste a la consulta. Elige el tipo de atención, el día y la hora; te llega un correo con los detalles y un enlace por si necesitas cancelar.</p>
<!-- /wp:paragraph -->

<!-- wp:pragui/agenda /--></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
<!-- /wp:pragui/recorrido -->
