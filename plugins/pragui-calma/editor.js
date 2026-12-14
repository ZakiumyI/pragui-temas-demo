/* Editor de los bloques Calma: opciones al costado y una vista previa simple (el 3D se ve en el sitio publicado). */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, TextControl, TextareaControl, SelectControl, RangeControl, ToggleControl, Button, Notice } = wp.components;
	const campo = ( a, set, k, label, area ) => el( area ? TextareaControl : TextControl, { label, value: a[ k ], onChange: ( v ) => set( { [ k ]: v } ) } );

	registerBlockType( 'pragui/respira', {
		edit( { attributes: a, setAttributes: set } ) {
			const props = useBlockProps( { className: 'pragui-respira sin-3d' } );
			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el( PanelBody, { title: 'Textos' }, campo( a, set, 'dato', 'Frase corta' ), campo( a, set, 'titulo', 'Título' ), campo( a, set, 'bajada', 'Bajada', true ), campo( a, set, 'boton1Texto', 'Botón principal' ), campo( a, set, 'boton1Enlace', 'Enlace botón principal' ), campo( a, set, 'boton2Texto', 'Botón secundario' ), campo( a, set, 'boton2Enlace', 'Enlace botón secundario' ), el( ToggleControl, { label: 'Mostrar la próxima hora disponible', checked: a.mostrarProxima, onChange: ( v ) => set( { mostrarProxima: v } ) } ) ),
					el(
						PanelBody,
						{ title: 'Respiración', initialOpen: false },
						el( Notice, { status: 'info', isDismissible: false }, 'La burbuja 3D y la guía se ven en el sitio publicado, con los colores de la paleta.' ),
						campo( a, set, 'textoRespira', 'Texto del botón' ),
						el( SelectControl, { label: 'Ritmo', value: a.ritmo, options: [ { label: 'Inhala 4, sostén 4, exhala 6 (suave)', value: '4-4-6' }, { label: 'Inhala 4, sostén 7, exhala 8 (relajación)', value: '4-7-8' }, { label: 'Caja: 4, 4, 4, 4', value: 'caja' } ], onChange: ( v ) => set( { ritmo: v } ) } ),
						el( RangeControl, { label: 'Ciclos', value: a.ciclos, min: 1, max: 10, onChange: ( v ) => set( { ciclos: v } ) } ),
						campo( a, set, 'textoFinal', 'Mensaje al terminar', true ),
						campo( a, set, 'botonFinal', 'Enlace al terminar (texto)' ),
						campo( a, set, 'enlaceFinal', 'Enlace al terminar' )
					)
				),
				el(
					'section',
					props,
					el(
						'div',
						{ className: 'pragui-respira__interior' },
						el( 'div', { className: 'pragui-respira__texto' }, el( 'p', { className: 'hero-dato' }, a.dato ), el( 'h1', null, a.titulo ), el( 'p', { className: 'has-large-font-size' }, a.bajada ) ),
						el( 'div', { className: 'pragui-respira__escena' }, el( 'div', { className: 'pragui-respira__circulo' } ), el( 'div', { className: 'pragui-respira__acciones' }, el( 'span', { className: 'pragui-respira__empezar' }, a.textoRespira ) ) )
					)
				)
			);
		},
		save: () => null,
	} );

	registerBlockType( 'pragui/camino', {
		edit( { attributes: a, setAttributes: set } ) {
			const props = useBlockProps( { className: 'pragui-camino' } );
			const pasos = Array.isArray( a.pasos ) ? a.pasos : [];
			const cambiar = ( i, k, v ) => set( { pasos: pasos.map( ( p, j ) => ( j === i ? Object.assign( {}, p, { [ k ]: v } ) : p ) ) } );
			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el( PanelBody, { title: 'Textos' }, el( Notice, { status: 'info', isDismissible: false }, 'El paisaje 3D se ve en el sitio publicado: al bajar, la niebla se despeja y van apareciendo los pasos.' ), campo( a, set, 'titulo', 'Título' ), campo( a, set, 'bajada', 'Bajada' ), campo( a, set, 'ctaTexto', 'Botón del último paso' ), campo( a, set, 'ctaEnlace', 'Enlace del botón' ), campo( a, set, 'ancla', 'Ancla (para enlaces como #como-trabajo)' ) ),
					el(
						PanelBody,
						{ title: 'Pasos', initialOpen: false },
						pasos.map( ( p, i ) =>
							el( 'div', { key: i, style: { borderTop: '1px solid #ddd', paddingTop: 8, marginBottom: 8 } }, el( TextControl, { label: 'Paso ' + ( i + 1 ), value: p.titulo, onChange: ( v ) => cambiar( i, 'titulo', v ) } ), el( TextareaControl, { label: 'Texto', value: p.texto, onChange: ( v ) => cambiar( i, 'texto', v ) } ), el( Button, { variant: 'link', isDestructive: true, onClick: () => set( { pasos: pasos.filter( ( _, j ) => j !== i ) } ) }, 'Quitar' ) )
						),
						pasos.length < 6 && el( Button, { variant: 'secondary', onClick: () => set( { pasos: pasos.concat( [ { titulo: 'Nuevo paso', texto: '' } ] ) } ) }, 'Agregar paso' )
					)
				),
				el(
					'section',
					props,
					el( 'div', { className: 'pragui-camino__capa' }, el( 'div', { className: 'pragui-camino__intro' }, el( 'h2', null, a.titulo ), el( 'p', null, a.bajada ) ), el( 'ol', { className: 'pragui-camino__pasos' }, pasos.map( ( p, i ) => el( 'li', { key: i, className: 'pragui-camino__paso' }, el( 'span', { className: 'pragui-camino__num' }, i + 1 + ' de ' + pasos.length ), el( 'h3', null, p.titulo ), el( 'p', null, p.texto ) ) ) ) )
				)
			);
		},
		save: () => null,
	} );
} )( window.wp );
