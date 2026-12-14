/*
 * Mapa de propiedades con MapLibre + OpenFreeMap (se carga solo cuando el mapa se acerca a la pantalla).
 * Los colores del mapa se adaptan a la paleta del sitio. Si el mapa no carga (sin WebGL, sin conexión
 * al servidor de mapas), se dibuja un plano de respaldo con los mismos marcadores.
 */
import { paleta, mezcla } from './paleta.js';

export const cargarMapLibre = () => import( 'maplibre-gl' ).then( ( m ) => m.default || m );

export function hayWebGL() {
	try {
		const c = document.createElement( 'canvas' );
		return !! ( c.getContext( 'webgl2' ) || c.getContext( 'webgl' ) );
	} catch ( e ) {
		return false;
	}
}

/** Recolorea cualquier estilo (OpenFreeMap u otro) según la paleta. modo: 'claro' | 'oscuro' | 'atardecer' */
export function recolorear( map, p, modo ) {
	const oscuro = modo !== 'claro';
	const fondo = modo === 'atardecer' ? mezcla( p.oscuro ? p.base : p.texto, '#1b2230', 0.45 ) : oscuro ? mezcla( p.base, p.texto, 0.04 ) : mezcla( p.base, p.texto, 0.025 );
	const c = {
		fondo,
		agua: oscuro ? mezcla( fondo, '#4f7ea8', 0.4 ) : mezcla( p.base, '#8fb6d6', 0.5 ),
		parque: oscuro ? mezcla( fondo, '#3f7d5a', 0.35 ) : mezcla( p.base, '#5f9d74', 0.22 ),
		calle: oscuro ? mezcla( fondo, '#ffffff', modo === 'atardecer' ? 0.16 : 0.12 ) : '#ffffff',
		calleBorde: oscuro ? mezcla( fondo, '#000000', 0.2 ) : mezcla( p.base, p.texto, 0.12 ),
		edificio: oscuro ? mezcla( fondo, '#ffffff', 0.07 ) : mezcla( p.base, p.texto, 0.07 ),
		etiqueta: oscuro ? mezcla( fondo, '#ffffff', 0.55 ) : p.apagado,
	};
	const capas = map.getStyle().layers || [];
	const pon = ( id, prop, valor ) => {
		try {
			map.setPaintProperty( id, prop, valor );
		} catch ( e ) {}
	};
	for ( const l of capas ) {
		const id = l.id.toLowerCase();
		if ( l.id.startsWith( 'pragui-' ) ) continue;
		if ( l.type === 'background' ) pon( l.id, 'background-color', c.fondo );
		else if ( l.type === 'fill' ) {
			let col = c.fondo;
			if ( /water|ocean|lake|river/.test( id ) ) col = c.agua;
			else if ( /park|grass|wood|forest|green|garden|landcover|cemetery|pitch/.test( id ) ) col = c.parque;
			else if ( /building/.test( id ) ) col = c.edificio;
			else if ( /road|highway|street|aeroway|transport/.test( id ) ) col = c.calle;
			pon( l.id, 'fill-color', col );
			pon( l.id, 'fill-outline-color', col );
		} else if ( l.type === 'line' ) {
			let col = c.calle;
			if ( /water|river|stream|canal/.test( id ) ) col = c.agua;
			else if ( /casing|outline|border/.test( id ) ) col = c.calleBorde;
			else if ( /boundary|admin/.test( id ) ) col = mezcla( c.fondo, c.etiqueta, 0.35 );
			else if ( /rail|transit/.test( id ) ) col = mezcla( c.fondo, c.etiqueta, 0.3 );
			pon( l.id, 'line-color', col );
		} else if ( l.type === 'fill-extrusion' ) {
			pon( l.id, 'fill-extrusion-color', c.edificio );
		} else if ( l.type === 'symbol' ) {
			if ( /poi|shield|transit|aerodrome/.test( id ) ) {
				try {
					map.setLayoutProperty( l.id, 'visibility', 'none' );
				} catch ( e ) {}
				continue;
			}
			pon( l.id, 'text-color', c.etiqueta );
			pon( l.id, 'text-halo-color', c.fondo );
		}
	}
	return c;
}

/** Botón con el precio, usado como marcador (en el mapa real y en el de respaldo). */
export function marcador( prop ) {
	const b = document.createElement( 'button' );
	b.type = 'button';
	b.className = 'prop-pin' + ( prop.estado === 'reservada' ? ' prop-pin--reservada' : '' );
	b.textContent = prop.precioTexto ? prop.precioTexto.replace( 'UF ', 'UF ' ) : prop.titulo;
	b.setAttribute( 'aria-label', `${ prop.titulo }, ${ prop.precioTexto }` );
	b.dataset.id = prop.id;
	return b;
}

function limites( puntos ) {
	const lats = puntos.map( ( p ) => p.lat );
	const lngs = puntos.map( ( p ) => p.lng );
	return [ [ Math.min( ...lngs ), Math.min( ...lats ) ], [ Math.max( ...lngs ), Math.max( ...lats ) ] ];
}

/* Círculo de ~200 m alrededor de un punto (ubicación aproximada en la ficha). */
function circulo( lng, lat, metros = 220 ) {
	const pts = [];
	for ( let i = 0; i <= 48; i++ ) {
		const a = ( i / 48 ) * Math.PI * 2;
		pts.push( [ lng + ( ( metros / 111320 ) * Math.cos( a ) ) / Math.cos( ( lat * Math.PI ) / 180 ), lat + ( metros / 110540 ) * Math.sin( a ) ] );
	}
	return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ pts ] } };
}

/* ---------------- Mapa + lista ---------------- */
export function montarMapa( raiz ) {
	const cfg = JSON.parse( raiz.dataset.config || '{}' );
	const props = ( cfg.propiedades || [] ).filter( ( p ) => p.lat && p.lng );
	const lienzo = raiz.querySelector( '.prop-mapa__lienzo' );
	const tarjetas = [ ...raiz.querySelectorAll( '.prop-mapa__tarjetas .prop-tarjeta' ) ];
	const pines = new Map(); // id -> elemento
	let mapa = null;

	/* Filtros (funcionan aunque el mapa no cargue) */
	const botones = [ ...raiz.querySelectorAll( '.prop-filtro' ) ];
	const vacio = raiz.querySelector( '.prop-mapa__tarjetas .prop-mapa__vacio' );
	function filtrar( f ) {
		botones.forEach( ( b ) => b.setAttribute( 'aria-pressed', String( b.dataset.filtro === f ) ) );
		const [ clave, valor ] = f.split( ':' );
		let n = 0;
		tarjetas.forEach( ( t ) => {
			const ok = clave === 'todas' || ( clave === 'tipo' && t.dataset.tipo === valor ) || ( clave === 'dorm' && +t.dataset.dormitorios >= +valor ) || ( clave === 'hasta' && +t.dataset.precio <= +valor );
			t.hidden = ! ok;
			if ( ok ) n++;
			const pin = pines.get( t.dataset.id );
			if ( pin ) pin.hidden = ! ok;
		} );
		if ( vacio ) vacio.hidden = n > 0;
	}
	botones.forEach( ( b ) => b.addEventListener( 'click', () => filtrar( b.dataset.filtro ) ) );
	raiz.querySelector( '.prop-filtro-limpiar' )?.addEventListener( 'click', () => filtrar( 'todas' ) );

	/* Tarjeta <-> marcador */
	function activar( id, desdeMapa ) {
		tarjetas.forEach( ( t ) => t.classList.toggle( 'activa', t.dataset.id === String( id ) ) );
		pines.forEach( ( el, k ) => el.classList.toggle( 'activo', k === String( id ) ) );
		if ( desdeMapa ) {
			const t = tarjetas.find( ( x ) => x.dataset.id === String( id ) );
			const lista = raiz.querySelector( '.prop-mapa__lista' );
			if ( t && lista && lista.scrollHeight > lista.clientHeight + 10 ) lista.scrollTo( { top: t.offsetTop - lista.offsetTop - 16, behavior: 'smooth' } );
		}
	}
	tarjetas.forEach( ( t ) => {
		t.addEventListener( 'mouseenter', () => activar( t.dataset.id ) );
		t.addEventListener( 'focusin', () => activar( t.dataset.id ) );
	} );
	function alTocarPin( prop, el ) {
		activar( prop.id, true );
		// En la ficha o en pantallas angostas (lista abajo), el pin lleva directo a la propiedad.
		if ( cfg.fija ) return;
		if ( window.matchMedia( '(max-width: 781px)' ).matches || el.classList.contains( 'activo-2' ) ) window.location.href = prop.enlace;
		el.classList.add( 'activo-2' );
		setTimeout( () => el.classList.remove( 'activo-2' ), 2500 );
	}

	/* Plano de respaldo */
	function respaldo() {
		if ( raiz.classList.contains( 'con-respaldo' ) ) return;
		raiz.classList.add( 'con-respaldo' );
		mapa?.remove?.();
		lienzo.innerHTML = '';
		const p = paleta( raiz );
		const c = { fondo: p.oscuro ? mezcla( p.base, p.texto, 0.04 ) : mezcla( p.base, p.texto, 0.03 ), calle: p.oscuro ? mezcla( p.base, '#ffffff', 0.1 ) : '#ffffff', av: p.oscuro ? mezcla( p.base, '#ffffff', 0.18 ) : mezcla( p.base, p.texto, 0.1 ), parque: mezcla( p.base, '#5f9d74', p.oscuro ? 0.3 : 0.25 ) };
		const svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;background:${ c.fondo }">
			<g stroke="${ c.calle }" stroke-width=".6" fill="none"><path d="M0 9H100M0 22H100M0 36H100M0 50H100M0 64H100M0 78H100M0 92H100"/><path d="M7 0V100M20 0V100M33 0V100M47 0V100M61 0V100M75 0V100M89 0V100"/></g>
			<rect x="52" y="66" width="16" height="10" fill="${ c.parque }"/><rect x="12" y="24" width="7" height="11" fill="${ c.parque }"/>
			<path d="M-5 90 L105 10" stroke="${ c.av }" stroke-width="2.2" fill="none"/><path d="M27 -5 C 37 40, 60 58, 72 105" stroke="${ c.av }" stroke-width="1.6" fill="none"/></svg>`;
		lienzo.insertAdjacentHTML( 'beforeend', svg );
		const todos = props.concat( cfg.vendidas || [] );
		if ( ! todos.length ) return;
		const [ [ x0, y0 ], [ x1, y1 ] ] = limites( todos );
		const pos = ( q ) => [ 10 + ( ( q.lng - x0 ) / ( x1 - x0 || 1 ) ) * 80, 12 + ( 1 - ( q.lat - y0 ) / ( y1 - y0 || 1 ) ) * 76 ];
		( cfg.vendidas || [] ).forEach( ( q ) => {
			const [ x, y ] = pos( q );
			lienzo.insertAdjacentHTML( 'beforeend', `<span class="prop-vendida" style="left:${ x }%;top:${ y }%"></span>` );
		} );
		props.forEach( ( q ) => {
			const el = marcador( q );
			const [ x, y ] = cfg.fija ? [ 50, 50 ] : pos( q );
			el.style.left = `${ x }%`;
			el.style.top = `${ y }%`;
			el.classList.add( 'prop-pin--plano' );
			el.addEventListener( 'click', () => alTocarPin( q, el ) );
			lienzo.appendChild( el );
			pines.set( String( q.id ), el );
		} );
	}

	async function iniciar() {
		if ( ! props.length && ! ( cfg.vendidas || [] ).length ) return respaldo();
		if ( ! hayWebGL() || ! cfg.estilo ) return respaldo();
		let maplibregl;
		try {
			maplibregl = await cargarMapLibre();
		} catch ( e ) {
			return respaldo();
		}
		const movil = window.matchMedia( '(max-width: 781px)' ).matches;
		const todos = props.concat( cfg.vendidas || [] );
		const opciones = {
			container: lienzo,
			style: cfg.estilo,
			attributionControl: { compact: true },
			cooperativeGestures: movil,
			dragRotate: false,
			pitchWithRotate: false,
			fadeDuration: 0,
		};
		if ( cfg.fija ) Object.assign( opciones, { center: [ props[ 0 ].lng, props[ 0 ].lat ], zoom: 14.6, scrollZoom: false } );
		else if ( todos.length > 1 ) Object.assign( opciones, { bounds: limites( todos ), fitBoundsOptions: { padding: movil ? 36 : 70, maxZoom: 15 } } );
		else Object.assign( opciones, { center: [ todos[ 0 ].lng, todos[ 0 ].lat ], zoom: 14.5 } );
		try {
			mapa = new maplibregl.Map( opciones );
		} catch ( e ) {
			return respaldo();
		}
		const plazo = setTimeout( respaldo, 9000 );
		mapa.on( 'error', ( e ) => {
			if ( ! mapa.loaded() && /style|source|fetch|Failed/i.test( String( e?.error?.message || e?.error || '' ) ) ) {
				clearTimeout( plazo );
				respaldo();
			}
		} );
		mapa.addControl( new maplibregl.NavigationControl( { showCompass: false } ), 'top-right' );
		mapa.on( 'load', () => {
			clearTimeout( plazo );
			if ( raiz.classList.contains( 'con-respaldo' ) ) return;
			const p = paleta( raiz );
			const c = recolorear( mapa, p, p.oscuro ? 'oscuro' : 'claro' );
			if ( ( cfg.vendidas || [] ).length ) {
				mapa.addSource( 'pragui-vendidas', { type: 'geojson', data: { type: 'FeatureCollection', features: cfg.vendidas.map( ( q ) => ( { type: 'Feature', geometry: { type: 'Point', coordinates: [ q.lng, q.lat ] } } ) ) } } );
				mapa.addLayer( { id: 'pragui-vendidas', type: 'circle', source: 'pragui-vendidas', paint: { 'circle-radius': 4, 'circle-color': mezcla( c.fondo, c.etiqueta, 0.7 ), 'circle-opacity': 0.75, 'circle-stroke-width': 1, 'circle-stroke-color': c.fondo } } );
			}
			if ( cfg.fija ) {
				const q = props[ 0 ];
				mapa.addSource( 'pragui-zona', { type: 'geojson', data: circulo( q.lng, q.lat ) } );
				mapa.addLayer( { id: 'pragui-zona', type: 'fill', source: 'pragui-zona', paint: { 'fill-color': p.acento, 'fill-opacity': 0.18 } } );
				mapa.addLayer( { id: 'pragui-zona-borde', type: 'line', source: 'pragui-zona', paint: { 'line-color': p.acento, 'line-width': 2 } } );
			}
			props.forEach( ( q ) => {
				const el = marcador( q );
				el.addEventListener( 'click', () => alTocarPin( q, el ) );
				const caja = document.createElement( 'div' );
				caja.appendChild( el );
				new maplibregl.Marker( { element: caja, anchor: 'center' } ).setLngLat( [ q.lng, q.lat ] ).addTo( mapa );
				pines.set( String( q.id ), el );
			} );
			raiz.classList.add( 'con-mapa' );
		} );
	}

	// Se carga cuando el mapa está por aparecer en pantalla (no frena la carga de la página).
	const io = new IntersectionObserver(
		( [ e ] ) => {
			if ( e.isIntersecting ) {
				io.disconnect();
				iniciar();
			}
		},
		{ rootMargin: '300px' }
	);
	io.observe( lienzo );
}
