/* Editor del bloque Capas: las capas se editan como grupos normales; las partículas se ven en el sitio publicado. */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, InnerBlocks, useBlockProps, useInnerBlocksProps } = wp.blockEditor;
	const { PanelBody, Notice } = wp.components;

	const capa = ( clase, internos ) => [ 'core/group', { className: ( 'capa ' + clase ).trim(), layout: { type: 'constrained' } }, internos ];

	registerBlockType( 'pragui/capas', {
		edit() {
			const props = useBlockProps( { className: 'pragui-capas en-editor' } );
			const internos = useInnerBlocksProps(
				{ className: 'pragui-capas__capas' },
				{
					template: [
						capa( 'forma-galaxia capa--portada', [ [ 'core/paragraph', { content: 'Hola, soy…' } ], [ 'core/heading', { level: 1, className: 'capa-gigante', content: 'Tu nombre' } ], [ 'core/paragraph', { content: 'Qué haces, en una frase.' } ] ] ),
						capa( 'forma-cumulo capa--izquierda', [ [ 'core/heading', { content: 'De dónde vienes' } ], [ 'core/paragraph', { content: 'Tu historia.' } ] ] ),
						capa( 'forma-estrellas', [ [ 'core/heading', { className: 'capa-gigante', content: 'Hablemos' } ] ] ),
					],
				}
			);
			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: 'Capas' },
						el(
							Notice,
							{ status: 'info', isDismissible: false },
							'Cada capa es un grupo con la clase "capa". La forma de las partículas detrás se elige agregando una de estas clases: forma-galaxia, forma-cumulo, forma-reticula, forma-anillo, forma-esfera o forma-estrellas. Con "capa--izquierda" el texto va a la izquierda y las partículas a la derecha (y al revés con "capa--derecha"). Para titulares enormes usa la clase "capa-gigante"; para tarjetas que se iluminan con el cursor, "capa-tarjeta". El efecto se ve en el sitio publicado.'
						)
					)
				),
				el( 'div', props, el( 'div', internos ) )
			);
		},
		save: () => el( InnerBlocks.Content ),
	} );
} )( window.wp );
