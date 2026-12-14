<?php
/**
 * Bloque "Capas": envuelve las capas y deja el lienzo de partículas (lo dibuja build/capas.js).
 *
 * @var array  $attributes
 * @var string $content
 */

defined( 'ABSPATH' ) || exit;

$env = get_block_wrapper_attributes( array( 'class' => 'pragui-capas' ) );
?>
<div <?php echo $env; // phpcs:ignore ?>>
	<div class="pragui-capas__fondo" aria-hidden="true"><canvas class="pragui-capas__lienzo"></canvas><div class="pragui-capas__velo"></div></div>
	<div class="pragui-capas__capas"><?php echo $content; // phpcs:ignore ?></div>
</div>
