<?php
/**
 * Title: Preguntas frecuentes (consulta)
 * Slug: pragui/psico-preguntas
 * Categories: pragui-salud
 * Description: Preguntas que se abren y cierran: duración, primera sesión, confidencialidad, cancelaciones y urgencias.
 */
$preguntas = array(
	array( '¿Cuánto dura un proceso de terapia?', 'Depende de lo que te trae. Algunas personas vienen unos pocos meses por algo puntual y otras se quedan más tiempo. Lo vamos revisando juntos, y puedes terminar cuando lo decidas.' ),
	array( '¿Qué pasa en la primera sesión?', 'Conversamos de lo que te trae, de tu historia y de lo que esperas de la terapia. No tienes que preparar nada. Al final te cuento cómo podríamos seguir.' ),
	array( '¿Lo que hablo es confidencial?', 'Sí. Todo lo que conversamos queda entre nosotros, salvo las excepciones que establece la ley cuando hay riesgo para tu vida o la de otras personas. Te las explico en la primera sesión.' ),
	array( '¿Cómo cancelo o cambio una hora?', 'Con el enlace que te llega en el correo de confirmación, o escribiéndome por WhatsApp. Te pido avisar con al menos 24 horas para poder ofrecer la hora a otra persona.' ),
	array( '¿Atiendes urgencias?', 'No. Si estás en una crisis o pensando en hacerte daño, llama a la Línea de Prevención del Suicidio *4141 (gratis, todos los días) o acude al servicio de urgencia más cercano.' ),
);
?>
<!-- wp:group {"anchor":"preguntas","align":"full","className":"seccion psico-preguntas","layout":{"type":"constrained","contentSize":"760px"}} -->
<div id="preguntas" class="wp-block-group alignfull seccion psico-preguntas"><!-- wp:heading -->
<h2 class="wp-block-heading">Preguntas frecuentes</h2>
<!-- /wp:heading --><?php foreach ( $preguntas as $p ) : ?>

<!-- wp:details -->
<details class="wp-block-details"><summary><?php echo esc_html( $p[0] ); ?></summary><!-- wp:paragraph -->
<p><?php echo esc_html( $p[1] ); ?></p>
<!-- /wp:paragraph --></details>
<!-- /wp:details --><?php endforeach; ?></div>
<!-- /wp:group -->
