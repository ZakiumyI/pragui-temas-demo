/* Editor de los bloques de propiedades: vista previa del servidor y opciones simples. */
( function ( wp ) {
	const { registerBlockType, getBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, TextControl, TextareaControl, ToggleControl, SelectControl, Notice } = wp.components;
	const SSR = wp.serverSideRender;
	const nota = ( t ) => el( Notice, { status: 'info', isDismissible: false }, t );
	const campo = ( a, set, k, label, area ) => el( area ? TextareaControl : TextControl, { key: k, label, value: a[ k ] || '', onChange: ( v ) => set( { [ k ]: v } ) } );
	const bloque = ( nombre, panel ) =>
		! getBlockType( nombre ) &&
		registerBlockType( nombre, {
			edit( { attributes: a, setAttributes: set } ) {
				return el( Fragment, null, el( InspectorControls, null, el( PanelBody, { title: 'Opciones' }, panel( a, set ) ) ), el( 'div', useBlockProps(), el( SSR, { block: nombre, attributes: a } ) ) );
			},
			save: () => null,
		} );

	bloque( 'pragui/propiedades-mapa', ( a, set ) => [
		nota( 'Las propiedades se agregan en el menú Propiedades. El mapa se ve en el sitio publicado.' ),
		campo( a, set, 'titulo', 'Título (vacío = "Propiedades disponibles en…")' ),
		campo( a, set, 'bajada', 'Bajada', true ),
		el( SelectControl, { key: 'n', label: 'Nivel del título', value: a.nivel, options: [ { label: 'Título principal (H1)', value: 1 }, { label: 'Título de sección (H2)', value: 2 } ], onChange: ( v ) => set( { nivel: +v } ) } ),
		el( ToggleControl, { key: 'v', label: 'Mostrar las vendidas en el mapa', checked: a.mostrarVendidas, onChange: ( v ) => set( { mostrarVendidas: v } ) } ),
	] );
	bloque( 'pragui/propiedades-grilla', ( a, set ) => [
		nota( 'Las propiedades se agregan en el menú Propiedades.' ),
		el( SelectControl, { key: 'e', label: 'Mostrar', value: a.estado, options: [ { label: 'Disponibles (y reservadas)', value: 'disponibles' }, { label: 'Vendidas', value: 'vendidas' } ], onChange: ( v ) => set( { estado: v } ) } ),
		el( TextControl, { key: 'm', label: 'Máximo', type: 'number', value: a.maximo, onChange: ( v ) => set( { maximo: +v || 12 } ) } ),
		campo( a, set, 'vacio', 'Texto si no hay propiedades', true ),
	] );
	bloque( 'pragui/tasacion', ( a, set ) => [ campo( a, set, 'titulo', 'Título' ), campo( a, set, 'bajada', 'Bajada', true ), campo( a, set, 'puntos', 'Qué incluye (uno por línea)', true ) ] );
	bloque( 'pragui/propiedades-recorrido', ( a, set ) => [
		nota( 'El recorrido 3D se ve en el sitio publicado: al bajar, la cámara vuela de propiedad en propiedad.' ),
		campo( a, set, 'titulo', 'Título' ),
		campo( a, set, 'bajada', 'Bajada', true ),
		campo( a, set, 'cierre', 'Frase final', true ),
	] );
	if ( ! getBlockType( 'pragui/ficha' ) ) {
		registerBlockType( 'pragui/ficha', { edit: () => el( 'div', useBlockProps(), nota( 'Ficha de la propiedad: fotos, datos, mapa y "Agendar una visita".' ) ), save: () => null } );
	}
} )( window.wp );
