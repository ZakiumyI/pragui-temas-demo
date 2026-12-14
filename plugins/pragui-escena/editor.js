/* Editor del bloque "Escena 3D del local". Sin compilación: usa los paquetes globales de WordPress.
 * La vista previa monta la misma escena del sitio (build/escena.js) y se vuelve a armar al cambiar opciones. */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment, useRef, useEffect, useState } = wp.element;
	const { InspectorControls, useBlockProps, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { PanelBody, TextControl, TextareaControl, SelectControl, ToggleControl, RangeControl, ColorPalette, Button, BaseControl, Notice } = wp.components;

	const CONFIG = window.praguiEscenaEditor || {};

	/* Mismos valores por defecto que src/local.js */
	const DEF = {
		tamano: 'mediano',
		pared: { estilo: 'liso', color: '#f1e9db', foto: '' },
		zocalo: { estilo: 'azulejo', color: '#1f4d3a' },
		piso: { estilo: 'madera', color1: '#b98a5a', color2: '#2b2b2b', foto: '' },
		aberturas: [ { tipo: 'ventana', pared: 'izquierda', pos: 0.5, ancho: 2.4 } ],
		puerta: { estilo: 'vidrio', color: '#1d1d1f' },
		vista: { foto: '', tren: true },
		barra: { pared: 'fondo', lado: 'final', largo: 3.6, color: '#4a3020', listones: '#8a5a36' },
		maquina: { color: '#1f4d3a' },
		vitrina: { ubicacion: 'barra-final', productos: [ 'croissant', 'croissant', 'muffin', 'torta' ] },
		mesas: { estilo: 'bistro', cantidad: 2, color: '#8a5a36', sillas: '#2c2c2e' },
		lamparas: { color: '#1f4d3a' },
		letrero: { mostrar: true, pared: 'izquierda', pos: 0.5, fondo: '#1f4d3a', texto: '#f3ecd9', logo: '' },
		pizarra: { mostrar: true },
		reloj: { mostrar: true, pared: 'fondo', pos: 0.41 },
		repisas: { mostrar: true, pared: 'fondo', pos: 0.17 },
		afiches: [],
		plantas: 3,
		alfombra: { mostrar: true, color: '#b7573a' },
	};

	const COLORES = [
		{ name: 'Verde botella', color: '#1f4d3a' },
		{ name: 'Terracota', color: '#b7573a' },
		{ name: 'Mostaza', color: '#c8962e' },
		{ name: 'Azul petróleo', color: '#1f4a5c' },
		{ name: 'Rosa viejo', color: '#c98b8b' },
		{ name: 'Negro', color: '#1d1d1f' },
		{ name: 'Blanco hueso', color: '#f1e9db' },
		{ name: 'Gris', color: '#9a9690' },
		{ name: 'Madera clara', color: '#c49a6c' },
		{ name: 'Madera media', color: '#8a5a36' },
		{ name: 'Madera oscura', color: '#4a3020' },
	];

	const PAREDES = [ { label: 'Pared del fondo', value: 'fondo' }, { label: 'Pared izquierda', value: 'izquierda' } ];
	const PRODUCTOS = [
		[ 'croissant', 'Croissant' ], [ 'muffin', 'Muffin' ], [ 'torta', 'Torta' ], [ 'galleta', 'Galletas' ],
		[ 'dona', 'Donas' ], [ 'empanada', 'Empanada' ], [ 'pan', 'Pan' ], [ '', 'Vacío' ],
	].map( ( [ value, label ] ) => ( { value, label } ) );
	const LUGARES = {
		pizarra: 'Pizarra de la carta',
		reloj: 'Reloj de la pared',
		ventana: 'Ventana',
		puerta: 'Puerta',
		barra: 'Barra y máquina de café',
		vitrina: 'Vitrina',
		mesa: 'Mesas del salón',
		letrero: 'Letrero del local',
	};

	function completar( l ) {
		const r = {};
		l = l || {};
		Object.keys( DEF ).forEach( ( k ) => {
			const d = DEF[ k ];
			if ( Array.isArray( d ) ) r[ k ] = Array.isArray( l[ k ] ) ? l[ k ] : d;
			else if ( d && typeof d === 'object' ) r[ k ] = Object.assign( {}, d, l[ k ] || {} );
			else r[ k ] = l[ k ] !== undefined ? l[ k ] : d;
		} );
		return r;
	}

	function parsearPizarra( texto ) {
		return String( texto || '' ).split( /\r\n|\r|\n/ ).map( ( x ) => x.split( '|' ).map( ( s ) => s.trim() ) ).filter( ( p ) => p[ 0 ] ).map( ( p ) => [ p[ 0 ], p[ 1 ] || '' ] );
	}

	/* ---------- controles pequeños ---------- */
	function Color( { label, value, onChange } ) {
		return el( BaseControl, { label, __nextHasNoMarginBottom: true }, el( ColorPalette, { colors: COLORES, value, onChange: ( v ) => onChange( v || value ), clearable: false } ) );
	}
	function Foto( { label, value, onChange, ayuda } ) {
		return el(
			BaseControl,
			{ label, help: ayuda },
			el(
				'div',
				{ className: 'pragui-escena-foto' },
				value && el( 'img', { src: value, alt: '' } ),
				el(
					MediaUploadCheck,
					{ fallback: el( 'p', null, 'Necesitas permiso para subir imágenes.' ) },
					el( MediaUpload, {
						allowedTypes: [ 'image' ],
						onSelect: ( m ) => onChange( ( m.sizes && m.sizes.large && m.sizes.large.url ) || m.url ),
						render: ( { open } ) => el( Button, { variant: 'secondary', onClick: open }, value ? 'Cambiar foto' : 'Elegir foto' ),
					} )
				),
				value && el( Button, { variant: 'link', isDestructive: true, onClick: () => onChange( '' ) }, 'Quitar' )
			)
		);
	}
	function Posicion( { label, value, onChange } ) {
		return el( RangeControl, { label, value: Math.round( ( value || 0 ) * 100 ), min: 0, max: 100, step: 1, onChange: ( v ) => onChange( ( v || 0 ) / 100 ), help: '0 = esquina del fondo/izquierda, 100 = esquina del frente/derecha' } );
	}

	/* ---------- vista previa 3D ---------- */
	function Vista( { config } ) {
		const ref = useRef( null );
		const [ error, setError ] = useState( '' );
		const clave = JSON.stringify( config );
		useEffect( () => {
			let desmontar = null;
			let vivo = true;
			const t = setTimeout( () => {
				if ( ! CONFIG.modulo ) return setError( 'No se encontró el archivo de la escena.' );
				import( CONFIG.modulo )
					.then( ( m ) => {
						if ( vivo && ref.current ) desmontar = m.montar( ref.current, { config, editor: true } );
					} )
					.catch( ( e ) => setError( String( e.message || e ) ) );
			}, 350 );
			return () => {
				vivo = false;
				clearTimeout( t );
				if ( desmontar ) desmontar();
			};
		}, [ clave ] );
		return el(
			'div',
			{ className: 'pragui-escena pragui-escena--editor', ref },
			el(
				'div',
				{ className: 'pragui-escena__escenario' },
				el( 'div', { className: 'pragui-escena__lienzo' } ),
				el( 'div', { className: 'pragui-escena__puntos' } ),
				el( 'button', { type: 'button', className: 'pragui-escena__hora' }, 'Ver de noche' ),
				el( 'div', { className: 'pragui-escena__panel', hidden: true }, el( 'button', { type: 'button', className: 'pragui-escena__cerrar' }, '×' ), el( 'h3', { tabIndex: -1 } ), el( 'p' ), el( 'a', { href: '#', hidden: true } ) )
			),
			error && el( 'p', { className: 'pragui-escena-editor__aviso' }, error )
		);
	}

	registerBlockType( 'pragui/escena-local', {
		edit( { attributes: a, setAttributes: set } ) {
			const props = useBlockProps( { className: 'pragui-escena-editor' } );
			const L = completar( a.local );
			const puntos = Array.isArray( a.puntos ) ? a.puntos : [];

			// Cambia una parte de la configuración del local
			const cambiar = ( grupo, campo, valor ) => {
				const nuevo = Object.assign( {}, a.local || {} );
				if ( campo === null ) nuevo[ grupo ] = valor;
				else nuevo[ grupo ] = Object.assign( {}, L[ grupo ], { [ campo ]: valor } );
				set( { local: nuevo } );
			};
			const lista = ( grupo, i, campo, valor ) => {
				const arr = L[ grupo ].slice();
				arr[ i ] = Object.assign( {}, arr[ i ], { [ campo ]: valor } );
				cambiar( grupo, null, arr );
			};
			const quitar = ( grupo, i ) => cambiar( grupo, null, L[ grupo ].filter( ( _, j ) => j !== i ) );

			const cambiarPunto = ( lugar, campo, valor ) => {
				const arr = puntos.slice();
				let i = arr.findIndex( ( p ) => p.lugar === lugar );
				if ( i < 0 ) {
					arr.push( { lugar, etiqueta: '', titulo: '', texto: '', enlace: '', boton: '' } );
					i = arr.length - 1;
				}
				arr[ i ] = Object.assign( {}, arr[ i ], { [ campo ]: valor } );
				set( { puntos: arr } );
			};
			const quitarPunto = ( lugar ) => set( { puntos: puntos.filter( ( p ) => p.lugar !== lugar ) } );

			const lado = L.barra.pared === 'fondo'
				? [ { label: 'A la izquierda', value: 'inicio' }, { label: 'Al centro', value: 'centro' }, { label: 'A la derecha', value: 'final' } ]
				: [ { label: 'Al fondo', value: 'inicio' }, { label: 'Al centro', value: 'centro' }, { label: 'Hacia adelante', value: 'final' } ];
			const hay = { ventana: L.aberturas.some( ( x ) => x.tipo === 'ventana' ), puerta: L.aberturas.some( ( x ) => x.tipo === 'puerta' ), vitrina: L.vitrina.ubicacion !== 'ninguna', mesa: L.mesas.cantidad > 0, reloj: L.reloj.mostrar, pizarra: L.pizarra.mostrar, letrero: L.letrero.mostrar, barra: true };

			const panelLocal = el(
				PanelBody,
				{ title: 'Local: paredes y piso', initialOpen: true },
				el( SelectControl, { label: 'Tamaño', value: L.tamano, options: [ { label: 'Pequeño', value: 'pequeno' }, { label: 'Mediano', value: 'mediano' }, { label: 'Grande', value: 'grande' } ], onChange: ( v ) => cambiar( 'tamano', null, v ) } ),
				el( SelectControl, { label: 'Paredes', value: L.pared.estilo, options: [ { label: 'Pintura lisa', value: 'liso' }, { label: 'Ladrillo', value: 'ladrillo' }, { label: 'Azulejo', value: 'azulejo' }, { label: 'Madera', value: 'madera' }, { label: 'Foto de la pared real', value: 'foto' } ], onChange: ( v ) => cambiar( 'pared', 'estilo', v ) } ),
				L.pared.estilo === 'foto'
					? el( Foto, { label: 'Foto de la pared', ayuda: 'Una foto de frente, sin muebles delante. Se repite a lo largo de la pared.', value: L.pared.foto, onChange: ( v ) => cambiar( 'pared', 'foto', v ) } )
					: el( Color, { label: 'Color de las paredes', value: L.pared.color, onChange: ( v ) => cambiar( 'pared', 'color', v ) } ),
				el( SelectControl, { label: 'Zócalo (parte baja de la pared)', value: L.zocalo.estilo, options: [ { label: 'Azulejos', value: 'azulejo' }, { label: 'Madera', value: 'madera' }, { label: 'Sin zócalo', value: 'ninguno' } ], onChange: ( v ) => cambiar( 'zocalo', 'estilo', v ) } ),
				L.zocalo.estilo !== 'ninguno' && el( Color, { label: 'Color del zócalo', value: L.zocalo.color, onChange: ( v ) => cambiar( 'zocalo', 'color', v ) } ),
				el( SelectControl, { label: 'Piso', value: L.piso.estilo, options: [ { label: 'Madera', value: 'madera' }, { label: 'Baldosa ajedrez', value: 'baldosa' }, { label: 'Baldosa hidráulica', value: 'hidraulico' }, { label: 'Cemento pulido', value: 'cemento' }, { label: 'Foto del piso real', value: 'foto' } ], onChange: ( v ) => cambiar( 'piso', 'estilo', v ) } ),
				L.piso.estilo === 'foto'
					? el( Foto, { label: 'Foto del piso', ayuda: 'Tómala desde arriba, mirando al suelo.', value: L.piso.foto, onChange: ( v ) => cambiar( 'piso', 'foto', v ) } )
					: el( Fragment, null, el( Color, { label: 'Color principal del piso', value: L.piso.color1, onChange: ( v ) => cambiar( 'piso', 'color1', v ) } ), [ 'baldosa', 'hidraulico' ].includes( L.piso.estilo ) && el( Color, { label: 'Segundo color', value: L.piso.color2, onChange: ( v ) => cambiar( 'piso', 'color2', v ) } ) )
			);

			const panelAberturas = el(
				PanelBody,
				{ title: 'Ventanas, puerta y vista', initialOpen: false },
				L.aberturas.map( ( ab, i ) =>
					el(
						'div',
						{ key: i, className: 'pragui-escena-item' },
						el( SelectControl, { label: 'Tipo', value: ab.tipo, options: [ { label: 'Ventana', value: 'ventana' }, { label: 'Puerta', value: 'puerta' } ], onChange: ( v ) => lista( 'aberturas', i, 'tipo', v ) } ),
						el( SelectControl, { label: 'Pared', value: ab.pared, options: PAREDES, onChange: ( v ) => lista( 'aberturas', i, 'pared', v ) } ),
						el( Posicion, { label: 'Posición en la pared', value: ab.pos, onChange: ( v ) => lista( 'aberturas', i, 'pos', v ) } ),
						ab.tipo === 'ventana' && el( RangeControl, { label: 'Ancho (metros)', value: ab.ancho || 2.4, min: 1, max: 5, step: 0.1, onChange: ( v ) => lista( 'aberturas', i, 'ancho', v ) } ),
						el( Button, { variant: 'link', isDestructive: true, onClick: () => quitar( 'aberturas', i ) }, 'Quitar' )
					)
				),
				el( 'div', { className: 'pragui-escena-botones' },
					el( Button, { variant: 'secondary', onClick: () => cambiar( 'aberturas', null, L.aberturas.concat( [ { tipo: 'ventana', pared: 'fondo', pos: 0.3, ancho: 2 } ] ) ) }, 'Agregar ventana' ),
					el( Button, { variant: 'secondary', onClick: () => cambiar( 'aberturas', null, L.aberturas.concat( [ { tipo: 'puerta', pared: 'izquierda', pos: 0.85 } ] ) ) }, 'Agregar puerta' )
				),
				el( SelectControl, { label: 'Estilo de la puerta', value: L.puerta.estilo, options: [ { label: 'Vidrio con marco', value: 'vidrio' }, { label: 'Madera', value: 'madera' }, { label: 'Doble hoja', value: 'doble' } ], onChange: ( v ) => cambiar( 'puerta', 'estilo', v ) } ),
				el( Color, { label: 'Color de la puerta', value: L.puerta.color, onChange: ( v ) => cambiar( 'puerta', 'color', v ) } ),
				el( Foto, { label: 'Lo que se ve por la ventana', ayuda: 'Una foto de la calle tomada desde dentro del local. Sin foto, se ve una calle genérica (o el andén con tren).', value: L.vista.foto, onChange: ( v ) => cambiar( 'vista', 'foto', v ) } ),
				! L.vista.foto && el( ToggleControl, { label: 'Andén con tren pasando (ventana izquierda)', checked: !! L.vista.tren, onChange: ( v ) => cambiar( 'vista', 'tren', v ) } )
			);

			const panelBarra = el(
				PanelBody,
				{ title: 'Barra y vitrina', initialOpen: false },
				el( SelectControl, { label: 'Pared de la barra', value: L.barra.pared, options: PAREDES, onChange: ( v ) => cambiar( 'barra', 'pared', v ) } ),
				el( SelectControl, { label: 'Ubicación', value: L.barra.lado, options: lado, onChange: ( v ) => cambiar( 'barra', 'lado', v ) } ),
				el( RangeControl, { label: 'Largo (metros)', value: L.barra.largo, min: 1.6, max: 6, step: 0.1, onChange: ( v ) => cambiar( 'barra', 'largo', v ) } ),
				el( Color, { label: 'Color de la barra', value: L.barra.color, onChange: ( v ) => cambiar( 'barra', 'color', v ) } ),
				el( Color, { label: 'Color de los listones', value: L.barra.listones, onChange: ( v ) => cambiar( 'barra', 'listones', v ) } ),
				el( Color, { label: 'Color de la máquina de café', value: L.maquina.color, onChange: ( v ) => cambiar( 'maquina', 'color', v ) } ),
				el( SelectControl, { label: 'Vitrina', value: L.vitrina.ubicacion, options: [ { label: 'Sobre la barra, en el extremo', value: 'barra-final' }, { label: 'Sobre la barra, al otro extremo', value: 'barra-inicio' }, { label: 'De piso, junto a la barra', value: 'piso' }, { label: 'Sin vitrina', value: 'ninguna' } ], onChange: ( v ) => cambiar( 'vitrina', 'ubicacion', v ) } ),
				L.vitrina.ubicacion !== 'ninguna' && el(
					BaseControl,
					{ label: 'Lo que hay en la vitrina' },
					[ 0, 1, 2, 3, 4, 5 ].map( ( i ) =>
						el( SelectControl, {
							key: i,
							hideLabelFromVision: true,
							label: 'Espacio ' + ( i + 1 ),
							value: L.vitrina.productos[ i ] || '',
							options: PRODUCTOS,
							onChange: ( v ) => {
								const p = L.vitrina.productos.slice();
								while ( p.length <= i ) p.push( '' );
								p[ i ] = v;
								cambiar( 'vitrina', 'productos', p );
							},
						} )
					)
				)
			);

			const panelMesas = el(
				PanelBody,
				{ title: 'Mesas y ambiente', initialOpen: false },
				el( SelectControl, { label: 'Estilo de mesas', value: L.mesas.estilo, options: [ { label: 'Bistró redonda', value: 'bistro' }, { label: 'Madera cuadrada', value: 'madera' }, { label: 'Alta con pisos', value: 'alta' }, { label: 'Mesa larga compartida', value: 'larga' } ], onChange: ( v ) => cambiar( 'mesas', 'estilo', v ) } ),
				el( RangeControl, { label: 'Cantidad', help: 'Se acomodan solas en el espacio libre.', value: L.mesas.cantidad, min: 0, max: 6, onChange: ( v ) => cambiar( 'mesas', 'cantidad', v ) } ),
				el( Color, { label: 'Color de las mesas', value: L.mesas.color, onChange: ( v ) => cambiar( 'mesas', 'color', v ) } ),
				el( Color, { label: 'Color de las sillas', value: L.mesas.sillas, onChange: ( v ) => cambiar( 'mesas', 'sillas', v ) } ),
				el( Color, { label: 'Color de las lámparas', value: L.lamparas.color, onChange: ( v ) => cambiar( 'lamparas', 'color', v ) } ),
				el( ToggleControl, { label: 'Alfombra', checked: !! L.alfombra.mostrar, onChange: ( v ) => cambiar( 'alfombra', 'mostrar', v ) } ),
				L.alfombra.mostrar && el( Color, { label: 'Color de la alfombra', value: L.alfombra.color, onChange: ( v ) => cambiar( 'alfombra', 'color', v ) } ),
				el( RangeControl, { label: 'Plantas', value: L.plantas, min: 0, max: 4, onChange: ( v ) => cambiar( 'plantas', null, v ) } )
			);

			const panelDeco = el(
				PanelBody,
				{ title: 'Letrero, afiches y paredes', initialOpen: false },
				el( ToggleControl, { label: 'Letrero con el nombre', checked: !! L.letrero.mostrar, onChange: ( v ) => cambiar( 'letrero', 'mostrar', v ) } ),
				L.letrero.mostrar && el( Fragment, null,
					el( SelectControl, { label: 'Pared del letrero', value: L.letrero.pared, options: PAREDES, onChange: ( v ) => cambiar( 'letrero', 'pared', v ) } ),
					el( Posicion, { label: 'Posición del letrero', value: L.letrero.pos, onChange: ( v ) => cambiar( 'letrero', 'pos', v ) } ),
					el( Foto, { label: 'Logo (opcional)', ayuda: 'Mejor en PNG con fondo transparente. Reemplaza el nombre escrito.', value: L.letrero.logo, onChange: ( v ) => cambiar( 'letrero', 'logo', v ) } ),
					el( Color, { label: 'Fondo del letrero', value: L.letrero.fondo, onChange: ( v ) => cambiar( 'letrero', 'fondo', v ) } ),
					! L.letrero.logo && el( Color, { label: 'Color de las letras', value: L.letrero.texto, onChange: ( v ) => cambiar( 'letrero', 'texto', v ) } )
				),
				el( ToggleControl, { label: 'Pizarra con la carta (sobre la barra)', checked: !! L.pizarra.mostrar, onChange: ( v ) => cambiar( 'pizarra', 'mostrar', v ) } ),
				el( ToggleControl, { label: 'Reloj', checked: !! L.reloj.mostrar, onChange: ( v ) => cambiar( 'reloj', 'mostrar', v ) } ),
				L.reloj.mostrar && el( Fragment, null,
					el( SelectControl, { label: 'Pared del reloj', value: L.reloj.pared, options: PAREDES, onChange: ( v ) => cambiar( 'reloj', 'pared', v ) } ),
					el( Posicion, { label: 'Posición del reloj', value: L.reloj.pos, onChange: ( v ) => cambiar( 'reloj', 'pos', v ) } )
				),
				el( ToggleControl, { label: 'Repisas con café y frascos', checked: !! L.repisas.mostrar, onChange: ( v ) => cambiar( 'repisas', 'mostrar', v ) } ),
				L.repisas.mostrar && el( Fragment, null,
					el( SelectControl, { label: 'Pared de las repisas', value: L.repisas.pared, options: PAREDES, onChange: ( v ) => cambiar( 'repisas', 'pared', v ) } ),
					el( Posicion, { label: 'Posición de las repisas', value: L.repisas.pos, onChange: ( v ) => cambiar( 'repisas', 'pos', v ) } )
				),
				el( 'h3', { className: 'pragui-escena-subtitulo' }, 'Afiches y cuadros' ),
				L.afiches.map( ( af, i ) =>
					el(
						'div',
						{ key: i, className: 'pragui-escena-item' },
						el( Foto, { label: 'Imagen', value: af.foto, onChange: ( v ) => lista( 'afiches', i, 'foto', v ) } ),
						el( SelectControl, { label: 'Pared', value: af.pared, options: PAREDES, onChange: ( v ) => lista( 'afiches', i, 'pared', v ) } ),
						el( Posicion, { label: 'Posición', value: af.pos, onChange: ( v ) => lista( 'afiches', i, 'pos', v ) } ),
						el( RangeControl, { label: 'Altura del centro (metros)', value: af.alto || 1.9, min: 1.2, max: 2.8, step: 0.05, onChange: ( v ) => lista( 'afiches', i, 'alto', v ) } ),
						el( SelectControl, { label: 'Tamaño', value: af.tamano || 'mediano', options: [ { label: 'Chico', value: 'chico' }, { label: 'Mediano', value: 'mediano' }, { label: 'Grande', value: 'grande' } ], onChange: ( v ) => lista( 'afiches', i, 'tamano', v ) } ),
						el( Color, { label: 'Marco', value: af.marco || '#1d1d1f', onChange: ( v ) => lista( 'afiches', i, 'marco', v ) } ),
						el( Button, { variant: 'link', isDestructive: true, onClick: () => quitar( 'afiches', i ) }, 'Quitar' )
					)
				),
				el( Button, { variant: 'secondary', onClick: () => cambiar( 'afiches', null, L.afiches.concat( [ { foto: '', pared: 'fondo', pos: 0.1, alto: 1.9, tamano: 'mediano', marco: '#1d1d1f' } ] ) ) }, 'Agregar afiche o cuadro' )
			);

			const panelesPuntos = Object.keys( LUGARES ).map( ( lugar ) => {
				const p = puntos.find( ( x ) => x.lugar === lugar );
				return el(
					PanelBody,
					{ key: lugar, title: 'Punto: ' + LUGARES[ lugar ], initialOpen: false },
					! hay[ lugar ] && el( Notice, { status: 'warning', isDismissible: false }, 'Este elemento no está en el local, así que el punto no se mostrará.' ),
					el( ToggleControl, { label: 'Mostrar este punto', checked: !! p, onChange: ( v ) => ( v ? cambiarPunto( lugar, 'etiqueta', LUGARES[ lugar ] ) : quitarPunto( lugar ) ) } ),
					p && el( TextControl, { label: 'Etiqueta (lo que se ve sobre la escena)', value: p.etiqueta, onChange: ( v ) => cambiarPunto( lugar, 'etiqueta', v ) } ),
					p && el( TextControl, { label: 'Título del recuadro', value: p.titulo, onChange: ( v ) => cambiarPunto( lugar, 'titulo', v ) } ),
					p && el( TextareaControl, { label: 'Texto', value: p.texto, onChange: ( v ) => cambiarPunto( lugar, 'texto', v ) } ),
					p && el( TextControl, { label: 'Texto del botón (opcional)', value: p.boton, onChange: ( v ) => cambiarPunto( lugar, 'boton', v ) } ),
					p && el( TextControl, { label: 'Enlace del botón', help: 'Por ejemplo #carta para bajar a la carta.', value: p.enlace, onChange: ( v ) => cambiarPunto( lugar, 'enlace', v ) } )
				);
			} );

			const config = {
				nombre: a.nombre || ( CONFIG.sitio || 'Mi café' ),
				tituloPizarra: a.tituloPizarra,
				pizarra: parsearPizarra( a.pizarra ),
				modo: a.modo,
				puntos,
				local: a.local || {},
			};

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					panelLocal,
					panelAberturas,
					panelBarra,
					panelMesas,
					panelDeco,
					el(
						PanelBody,
						{ title: 'Textos de la portada', initialOpen: false },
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
						{ title: 'Pizarra y nombre', initialOpen: false },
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
					panelesPuntos
				),
				el(
					'div',
					props,
					el( Vista, { config } ),
					el( 'div', { className: 'pragui-escena-editor__textos' },
						el( 'p', { className: 'pragui-escena-editor__dato' }, a.dato ),
						el( 'h1', { className: 'pragui-escena-editor__titulo' }, a.titulo ),
						el( 'p', null, a.bajada )
					)
				)
			);
		},
		save: () => null,
	} );
} )( window.wp );
