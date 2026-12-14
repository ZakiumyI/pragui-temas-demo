<?php
/**
 * Bloque "Recorrido": envuelve los capítulos y deja el lugar para el paisaje (lo dibuja build/calma.js).
 * Sin 3D o con movimiento reducido, los capítulos se ven como secciones normales.
 *
 * @var array  $attributes
 * @var string $content
 */

defined( 'ABSPATH' ) || exit;

$env = get_block_wrapper_attributes( array( 'class' => 'pragui-recorrido' ) );
?>
<div <?php echo $env; // phpcs:ignore ?>>
	<div class="pragui-recorrido__fondo" aria-hidden="true"><div class="pragui-recorrido__lienzo"></div></div>
	<div class="pragui-recorrido__capitulos"><?php echo $content; // phpcs:ignore ?></div>
</div>
