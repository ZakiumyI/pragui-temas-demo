/* Editor de los bloques de agenda: vista previa real (se dibuja en el servidor) y opciones simples. */
( function ( wp ) {
	const { registerBlockType, getBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, TextControl, ToggleControl, Notice } = wp.components;
	const SSR = wp.serverSideRender;
	const panel = () => el( Notice, { status: 'info', isDismissible: false }, 'Las horas, los servicios y los precios se cambian en el panel: Citas → Horario y servicios.' );

	if ( ! getBlockType( 'pragui/agenda' ) ) {
		registerBlockType( 'pragui/agenda', {
			edit( { attributes: a, setAttributes: set } ) {
				const props = useBlockProps();
				return el(
					Fragment,
					null,
					el(
						InspectorControls,
						null,
						el(
							PanelBody,
							{ title: 'Agenda' },
							panel(),
							el( TextControl, { label: 'Texto del botón', value: a.textoBoton, onChange: ( v ) => set( { textoBoton: v } ) } ),
							el( ToggleControl, { label: 'Preguntar el motivo (opcional para el paciente)', checked: a.pedirMotivo, onChange: ( v ) => set( { pedirMotivo: v } ) } ),
							a.pedirMotivo && el( TextControl, { label: 'Pregunta del motivo', value: a.textoMotivo, onChange: ( v ) => set( { textoMotivo: v } ) } ),
							el( TextControl, { label: 'Texto de autorización de datos', value: a.textoPrivacidad, onChange: ( v ) => set( { textoPrivacidad: v } ) } )
						)
					),
					el( 'div', props, el( SSR, { block: 'pragui/agenda', attributes: a } ) )
				);
			},
			save: () => null,
		} );
	}

	if ( ! getBlockType( 'pragui/proxima-hora' ) ) {
		registerBlockType( 'pragui/proxima-hora', {
			edit( { attributes: a, setAttributes: set } ) {
				const props = useBlockProps();
				return el(
					Fragment,
					null,
					el( InspectorControls, null, el( PanelBody, { title: 'Próxima hora' }, el( TextControl, { label: 'Etiqueta', value: a.etiqueta, onChange: ( v ) => set( { etiqueta: v } ) } ), el( TextControl, { label: 'Enlace', value: a.enlace, onChange: ( v ) => set( { enlace: v } ) } ) ) ),
					el( 'div', props, el( SSR, { block: 'pragui/proxima-hora', attributes: a } ) )
				);
			},
			save: () => null,
		} );
	}
} )( window.wp );
