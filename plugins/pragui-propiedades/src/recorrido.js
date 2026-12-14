/*
 * Premium: el barrio en 3D al atardecer. Cada tramo de la página es una parada: la cámara vuela
 * hasta cada propiedad disponible mientras se baja, y aparece su ficha.
 */
import { paleta, mezcla } from './paleta.js';
import { cargarMapLibre, hayWebGL, recolorear, marcador } from './mapa.js';

const suave = ( x ) => x * x * ( 3 - 2 * x );
const entre = ( a, b, t ) => a + ( b - a ) * t;
const angulo = ( a, b, t ) => a + ( ( ( ( b - a + 540 ) % 360 ) - 180 ) * t );

export async function montarRecorrido( raiz ) {
	const cfg = JSON.parse( raiz.dataset.config || '{}' );
	const props = cfg.propiedades || [];
	const tramos = [ ...raiz.querySelectorAll( '.prop-tramo' ) ];
	const estatico = () => raiz.classList.add( 'estatico' );
	if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches || ! hayWebGL() || ! cfg.estilo || ! props.length ) return estatico();

	// Las fichas aparecen al llegar a su tramo
	const io = new IntersectionObserver( ( es ) => es.forEach( ( e ) => e.target.classList.toggle( 'visto', e.isIntersecting ) ), { threshold: 0.35 } );
	tramos.forEach( ( t ) => io.observe( t ) );
	raiz.classList.add( 'activo' );

	let maplibregl;
	try {
		maplibregl = await cargarMapLibre();
	} catch ( e ) {
		raiz.classList.remove( 'activo' );
		return estatico();
	}
	const movil = window.matchMedia( '(max-width: 781px)' ).matches;
	const lienzo = raiz.querySelector( '.prop-recorrido__lienzo' );
	const todos = props.concat( cfg.vendidas || [] );
	const lats = todos.map( ( p ) => p.lat );
	const lngs = todos.map( ( p ) => p.lng );
	const caja = [ [ Math.min( ...lngs ), Math.min( ...lats ) ], [ Math.max( ...lngs ), Math.max( ...lats ) ] ];

	let mapa;
	try {
		mapa = new maplibregl.Map( {
			container: lienzo,
			style: cfg.estilo,
			interactive: false,
			attributionControl: { compact: true },
			bounds: caja,
			fitBoundsOptions: { padding: 40 },
			pitch: 50,
			maxPitch: 75,
			fadeDuration: 0,
			pixelRatio: movil ? 1 : Math.min( window.devicePixelRatio, 1.75 ),
		} );
	} catch ( e ) {
		raiz.classList.remove( 'activo' );
		return estatico();
	}
	const plazo = setTimeout( () => {
		if ( ! mapa.loaded() ) {
			mapa.remove();
			raiz.classList.remove( 'activo' );
			estatico();
		}
	}, 10000 );

	mapa.on( 'load', () => {
		clearTimeout( plazo );
		const p = paleta( raiz );
		const c = recolorear( mapa, p, 'atardecer' );
		const estilo = mapa.getStyle();
		// Edificios en 3D: si el estilo ya los trae extruidos se colorean; si no, se agregan desde OpenFreeMap.
		const extruidos = estilo.layers.filter( ( l ) => l.type === 'fill-extrusion' );
		const colorEdificio = [ 'interpolate', [ 'linear' ], [ 'coalesce', [ 'get', 'render_height' ], [ 'get', 'height' ], 8 ], 0, mezcla( c.fondo, '#ffffff', 0.1 ), 30, mezcla( c.fondo, p.destaque, 0.35 ), 90, mezcla( p.destaque, '#ffffff', 0.25 ) ];
		if ( extruidos.length ) {
			extruidos.forEach( ( l ) => mapa.setPaintProperty( l.id, 'fill-extrusion-color', colorEdificio ) );
		} else if ( estilo.sources.openmaptiles ) {
			estilo.layers.filter( ( l ) => /building/.test( l.id ) && l.type === 'fill' ).forEach( ( l ) => mapa.setLayoutProperty( l.id, 'visibility', 'none' ) );
			mapa.addLayer( {
				id: 'pragui-edificios',
				type: 'fill-extrusion',
				source: 'openmaptiles',
				'source-layer': 'building',
				minzoom: 13,
				paint: {
					'fill-extrusion-color': colorEdificio,
					'fill-extrusion-height': [ 'coalesce', [ 'get', 'render_height' ], 8 ],
					'fill-extrusion-base': [ 'coalesce', [ 'get', 'render_min_height' ], 0 ],
					'fill-extrusion-opacity': 0.92,
				},
			} );
		}
		try {
			mapa.setLight( { anchor: 'map', color: mezcla( p.destaque, '#ffffff', 0.4 ), intensity: 0.45, position: [ 1.3, 250, 25 ] } );
		} catch ( e ) {}
		try {
			mapa.setSky( { 'sky-color': mezcla( c.fondo, '#5a6f9a', 0.55 ), 'horizon-color': mezcla( p.destaque, '#f3b48a', 0.45 ), 'fog-color': mezcla( c.fondo, p.destaque, 0.25 ), 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.45 } );
		} catch ( e ) {}
		if ( ( cfg.vendidas || [] ).length ) {
			mapa.addSource( 'pragui-vendidas', { type: 'geojson', data: { type: 'FeatureCollection', features: cfg.vendidas.map( ( q ) => ( { type: 'Feature', geometry: { type: 'Point', coordinates: [ q.lng, q.lat ] } } ) ) } } );
			mapa.addLayer( { id: 'pragui-vendidas', type: 'circle', source: 'pragui-vendidas', paint: { 'circle-radius': 4, 'circle-color': mezcla( p.destaque, '#ffffff', 0.3 ), 'circle-opacity': 0.55, 'circle-pitch-alignment': 'map' } } );
		}
		props.forEach( ( q ) => {
			const el = marcador( q );
			el.tabIndex = -1;
			el.setAttribute( 'aria-hidden', 'true' );
			const caja = document.createElement( 'div' );
			caja.appendChild( el );
			new maplibregl.Marker( { element: caja, anchor: 'bottom' } ).setLngLat( [ q.lng, q.lat ] ).addTo( mapa );
			pines.push( el );
		} );

		// Paradas de la cámara: vista general, cada propiedad y de nuevo la vista general.
		const general = mapa.cameraForBounds( caja, { padding: movil ? 10 : 40, pitch: 55, bearing: -18 } ) || { center: mapa.getCenter(), zoom: 13.5 };
		const gz = ( general.zoom ?? 13.5 ) + 0.5;
		const gc = general.center ? maplibregl.LngLat.convert( general.center ) : mapa.getCenter();
		paradas = [ { lng: gc.lng, lat: gc.lat, zoom: gz, pitch: 55, bearing: -18 } ];
		props.forEach( ( q, i ) => {
			// La ficha tapa un lado de la pantalla: la cámara deja la casa en el lado libre.
			paradas.push( { lng: q.lng, lat: q.lat, zoom: movil ? 16 : 16.4, pitch: 62, bearing: -35 + ( ( i * 47 ) % 120 ), lado: movil ? 0 : i % 2 ? -1 : 1 } );
		} );
		paradas.push( { lng: gc.lng, lat: gc.lat, zoom: gz - 0.2, pitch: 58, bearing: 25 } );
		raiz.classList.add( 'con-mapa' );
		medir();
		actual = objetivo;
		dibujar();
	} );

	const pines = [];
	let paradas = [];
	let objetivo = 0;
	let actual = 0;
	let pedido = false;

	/* Posición continua según qué tramo está en el centro de la pantalla */
	function medir() {
		const centro = window.innerHeight / 2;
		const cs = tramos.map( ( t ) => {
			const r = t.getBoundingClientRect();
			return r.top + r.height / 2;
		} );
		let s = 0;
		if ( centro <= cs[ 0 ] ) s = 0;
		else if ( centro >= cs[ cs.length - 1 ] ) s = cs.length - 1;
		else {
			for ( let k = 0; k < cs.length - 1; k++ ) {
				if ( centro >= cs[ k ] && centro <= cs[ k + 1 ] ) {
					const t = ( centro - cs[ k ] ) / ( cs[ k + 1 ] - cs[ k ] );
					s = k + suave( Math.min( Math.max( ( t - 0.18 ) / 0.64, 0 ), 1 ) ); // se detiene un rato en cada parada
					break;
				}
			}
		}
		objetivo = s;
		if ( ! pedido ) {
			pedido = true;
			requestAnimationFrame( paso );
		}
	}

	function paso() {
		pedido = false;
		actual += ( objetivo - actual ) * ( movil ? 0.25 : 0.14 );
		if ( Math.abs( objetivo - actual ) < 0.0005 ) actual = objetivo;
		dibujar();
		if ( actual !== objetivo ) {
			pedido = true;
			requestAnimationFrame( paso );
		}
	}

	function dibujar() {
		if ( ! paradas.length ) return;
		const i = Math.min( Math.floor( actual ), paradas.length - 2 );
		const t = Math.min( Math.max( actual - i, 0 ), 1 );
		const a = paradas[ i ];
		const b = paradas[ i + 1 ];
		// Vuelo: se aleja un poco a mitad de camino entre dos casas
		const salto = Math.min( 1.6, Math.abs( a.zoom - b.zoom ) < 1 ? 1.1 : 0.4 );
		const zoom = entre( a.zoom, b.zoom, t ) - Math.sin( Math.PI * t ) * salto;
		const lado = entre( a.lado || 0, b.lado || 0, t );
		mapa.jumpTo( {
			center: [ entre( a.lng, b.lng, t ), entre( a.lat, b.lat, t ) ],
			zoom,
			pitch: entre( a.pitch, b.pitch, t ),
			bearing: angulo( a.bearing, b.bearing, t ),
			padding: { left: lado > 0 ? lienzo.clientWidth * 0.42 * lado : 0, right: lado < 0 ? lienzo.clientWidth * 0.42 * -lado : 0, top: 0, bottom: 0 },
		} );
		const cerca = Math.round( actual ) - 1;
		// En la vista general (inicio y cierre) los precios se ocultan para no tapar el texto.
		raiz.classList.toggle( 'vista-general', actual < 0.5 || actual > paradas.length - 1.5 );
		pines.forEach( ( el, k ) => el.classList.toggle( 'activo', k === cerca && Math.abs( actual - Math.round( actual ) ) < 0.3 ) );
	}

	window.addEventListener( 'scroll', medir, { passive: true } );
	window.addEventListener( 'resize', () => {
		mapa.resize();
		medir();
	} );
}
