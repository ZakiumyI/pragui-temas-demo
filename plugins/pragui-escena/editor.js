/* Editor del bloque "Escena 3D del local". Sin compilación: usa los paquetes globales de WordPress. */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, TextControl, TextareaControl, SelectControl, ToggleControl } = wp.components;

	const LUGARES = {
		pizarra: 'Pizarra de la carta',
		reloj: 'Reloj de la pared',
		ventana: 'Ventana al andén',
		barra: 'Barra y máquina de café',
		mesa: 'Mesas del salón',
	};

	registerBlockType( 'pragui/escena-local', {
		edit( { attributes: a, setAttributes: set } ) {
			const props = useBlockProps( { className: 'pragui-escena-editor' } );
			const puntos = Array.isArray( a.puntos ) ? a.puntos : [];
			const cambiarPunto = ( lugar, campo, valor ) => {
				const lista = puntos.slice();
				let i = lista.findIndex( ( p ) => p.lugar === lugar );
				if ( i < 0 ) {
					lista.push( { lugar, etiqueta: '', titulo: '', texto: '', enlace: '', boton: '' } );
					i = lista.length - 1;
				}
				lista[ i ] = Object.assign( {}, lista[ i ], { [ campo ]: valor } );
				set( { puntos: lista } );
			};
			const quitarPunto = ( lugar ) => set( { puntos: puntos.filter( ( p ) => p.lugar !== lugar ) } );

			const paneles = Object.keys( LUGARES ).map( ( lugar ) => {
				const p = puntos.find( ( x ) => x.lugar === lugar );
				return el(
					PanelBody,
					{ key: lugar, title: 'Punto: ' + LUGARES[ lugar ], initialOpen: false },
					el( ToggleControl, {
						label: 'Mostrar este punto',
						checked: !! p,
						onChange: ( v ) => ( v ? cambiarPunto( lugar, 'etiqueta', LUGARES[ lugar ] ) : quitarPunto( lugar ) ),
					} ),
					p && el( TextControl, { label: 'Etiqueta (lo que se ve sobre la escena)', value: p.etiqueta, onChange: ( v ) => cambiarPunto( lugar, 'etiqueta', v ) } ),
					p && el( TextControl, { label: 'Título del recuadro', value: p.titulo, onChange: ( v ) => cambiarPunto( lugar, 'titulo', v ) } ),
					p && el( TextareaControl, { label: 'Texto', value: p.texto, onChange: ( v ) => cambiarPunto( lugar, 'texto', v ) } ),
					p && el( TextControl, { label: 'Texto del botón (opcional)', value: p.boton, onChange: ( v ) => cambiarPunto( lugar, 'boton', v ) } ),
					p && el( TextControl, { label: 'Enlace del botón', help: 'Por ejemplo #carta para bajar a la carta.', value: p.enlace, onChange: ( v ) => cambiarPunto( lugar, 'enlace', v ) } )
				);
			} );

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: 'Textos de la portada', initialOpen: true },
						el( TextControl, { label: 'Frase corta (arriba del título)', value: a.dato, onChange: ( v ) => set( { dato: v } ) } ),
						el( TextControl, { label: 'Título', value: a.titulo, onChange: ( v ) => set( { titulo: v } ) } ),
						el( TextareaControl, { label: 'Bajada', value: a.bajada, onChange: ( v ) => set( { bajada: v } ) } ),
						el( TextControl, { label: 'Botón principal', value: a.boton1Texto, onChange: ( v ) => set( { boton1Texto: v } ) } ),
						el( TextControl, { label: 'Enlace del botón principal', value: a.boton1Enlace, onChange: ( v ) => set( { boton1Enlace: v } ) } ),
						el( TextControl, { label: 'Botón secundario', value: a.boton2Texto, onChange: ( v ) => set( { boton2Texto: v } ) } ),
						el( TextControl, { label: 'Enlace del botón secundario', value: a.boton2Enlace, onChange: ( v ) => set( { boton2Enlace: v } ) } )
					),
					el(
						PanelBody,
						{ title: 'Pizarra y letrero', initialOpen: false },
						el( TextControl, { label: 'Nombre en el letrero', help: 'Si queda vacío, se usa el nombre del sitio.', value: a.nombre, onChange: ( v ) => set( { nombre: v } ) } ),
						el( TextControl, { label: 'Título de la pizarra', value: a.tituloPizarra, onChange: ( v ) => set( { tituloPizarra: v } ) } ),
						el( TextareaControl, { label: 'Productos de la pizarra', help: 'Uno por línea: Nombre | Precio. Se ven hasta 5.', value: a.pizarra, rows: 6, onChange: ( v ) => set( { pizarra: v } ) } )
					),
					el(
						PanelBody,
						{ title: 'Día y noche', initialOpen: false },
						el( SelectControl, {
							label: 'Cómo se ve al entrar',
							value: a.modo,
							options: [
								{ label: 'Según la hora (de día o de noche)', value: 'auto' },
								{ label: 'Siempre de día', value: 'dia' },
								{ label: 'Siempre de noche', value: 'noche' },
							],
							onChange: ( v ) => set( { modo: v } ),
						} )
					),
					paneles
				),
				el(
					'div',
					props,
					el( 'p', { className: 'pragui-escena-editor__aviso' }, 'Escena 3D del local · se ve en movimiento en el sitio publicado' ),
					el( 'p', { className: 'pragui-escena-editor__dato' }, a.dato ),
					el( 'h1', { className: 'pragui-escena-editor__titulo' }, a.titulo ),
					el( 'p', null, a.bajada ),
					el( 'p', { className: 'pragui-escena-editor__puntos' }, 'Puntos: ' + puntos.map( ( p ) => p.etiqueta ).join( ' · ' ) )
				)
			);
		},
		save: () => null,
	} );
} )( window.wp );
