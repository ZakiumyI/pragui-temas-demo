/* Editor del bloque "Vitrina de productos". Sin compilación. */
( function ( wp ) {
	const el = wp.element.createElement;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, SelectControl, TextControl, RangeControl } = wp.components;

	wp.blocks.registerBlockType( 'pragui/vitrina', {
		edit( { attributes: a, setAttributes: set } ) {
			return el(
				wp.element.Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: 'Qué productos mostrar', initialOpen: true },
						el( SelectControl, {
							label: 'Productos',
							value: a.origen,
							options: [
								{ label: 'Los destacados (con estrella en Productos)', value: 'destacados' },
								{ label: 'Los que yo elija', value: 'elegidos' },
							],
							onChange: ( v ) => set( { origen: v } ),
						} ),
						a.origen === 'elegidos' &&
							el( TextControl, { label: 'ID de los productos, separados por coma', help: 'El ID aparece al pasar el mouse sobre el producto en Productos.', value: a.ids, onChange: ( v ) => set( { ids: v } ) } ),
						el( RangeControl, { label: 'Máximo de productos', min: 1, max: 12, value: a.maximo, onChange: ( v ) => set( { maximo: v } ) } )
					)
				),
				el(
					'div',
					useBlockProps( { className: 'pragui-vitrina-editor' } ),
					el( 'strong', null, 'Vitrina de productos a pantalla completa' ),
					el( 'p', null, a.origen === 'destacados' ? 'Muestra los productos destacados, uno por pantalla.' : 'Muestra los productos elegidos, uno por pantalla.' ),
					el( 'p', null, 'Las animaciones y el 3D se ven en el sitio publicado. Los colores de fondo y el modelo 3D se configuran en cada producto, en el recuadro "Vitrina".' )
				)
			);
		},
		save: () => null,
	} );
} )( window.wp );
