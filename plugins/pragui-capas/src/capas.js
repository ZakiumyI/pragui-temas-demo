/*
 * Bloque "Capas": cada capa ocupa la pantalla y la siguiente sube por encima, mientras la anterior
 * se aleja. Detrás, un campo de partículas cambia de forma con cada capa (clase "forma-galaxia",
 * "forma-cumulo", etc. en el grupo de la capa). El cursor ilumina las partículas y las tarjetas.
 * Sin WebGL o con movimiento reducido, las capas se ven como secciones normales.
 */
import { crearCampo } from './particulas.js';
import { NOMBRES } from './formas.js';

const reducir = () => window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
function hayWebGL() {
	try {
		const c = document.createElement( 'canvas' );
		return !! ( c.getContext( 'webgl2' ) || c.getContext( 'webgl' ) );
	} catch ( e ) {
		return false;
	}
}

/* ---------- Colores: los de la paleta, llevados a luces que brillen sobre fondo oscuro ---------- */
function rgb( css ) {
	const c = document.createElement( 'canvas' ).getContext( '2d' );
	c.fillStyle = '#000';
	c.fillStyle = css || '#000';
	const h = c.fillStyle;
	if ( h.startsWith( '#' ) ) return [ 1, 3, 5 ].map( ( i ) => parseInt( h.slice( i, i + 2 ), 16 ) / 255 );
	const m = h.match( /[\d.]+/g ) || [ 0, 0, 0 ];
	return m.slice( 0, 3 ).map( ( v ) => +v / 255 );
}
const luminancia = ( [ r, g, b ] ) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
function aHsl( [ r, g, b ] ) {
	const mx = Math.max( r, g, b );
	const mn = Math.min( r, g, b );
	const l = ( mx + mn ) / 2;
	if ( mx === mn ) return [ 0, 0, l ];
	const d = mx - mn;
	const s = l > 0.5 ? d / ( 2 - mx - mn ) : d / ( mx + mn );
	const h = mx === r ? ( g - b ) / d + ( g < b ? 6 : 0 ) : mx === g ? ( b - r ) / d + 2 : ( r - g ) / d + 4;
	return [ h / 6, s, l ];
}
function hex( h, s, l ) {
	const f = ( n ) => {
		const k = ( n + h * 12 ) % 12;
		const a = s * Math.min( l, 1 - l );
		return Math.round( 255 * ( l - a * Math.max( -1, Math.min( k - 3, 9 - k, 1 ) ) ) )
			.toString( 16 )
			.padStart( 2, '0' );
	};
	return `#${ f( 0 ) }${ f( 8 ) }${ f( 4 ) }`;
}
// Una luz: mismo tono, bien saturada y clara.
const luz = ( c, giro = 0 ) => {
	const [ h, s, l ] = aHsl( c );
	return hex( ( h + giro + 1 ) % 1, Math.max( s, 0.65 ), Math.min( Math.max( l, 0.62 ), 0.74 ) );
};

function paletaDe( raiz ) {
	const cs = getComputedStyle( raiz );
	const v = ( k ) => rgb( cs.getPropertyValue( `--wp--preset--color--${ k }` ).trim() );
	const base = v( 'base' );
	const contraste = v( 'contraste' );
	const oscura = luminancia( base ) < 0.4;
	const fondo = oscura ? base : contraste;
	const texto = oscura ? contraste : base;
	const acento = v( 'acento' );
	const destaque = v( 'destaque' );
	const p = {
		luz1: luz( acento ),
		luz2: luz( destaque ),
		complemento: luz( acento, -0.3 ),
		calido: luz( destaque, 0.07 ),
		blanco: '#f1eeff',
	};
	const css = ( c ) => `rgb(${ c.map( ( x ) => Math.round( x * 255 ) ).join( ' ' ) })`;
	raiz.style.setProperty( '--capas-fondo', css( fondo ) );
	raiz.style.setProperty( '--capas-texto', css( texto ) );
	raiz.style.setProperty( '--capas-luz1', p.luz1 );
	raiz.style.setProperty( '--capas-luz2', p.luz2 );
	raiz.style.setProperty( '--capas-luz3', p.complemento );
	return p;
}

/* ---------- Montaje ---------- */
function montar( raiz ) {
	const capas = [ ...raiz.querySelectorAll( ':scope > .pragui-capas__capas > .capa' ) ];
	if ( ! capas.length ) return;
	capas.forEach( ( c, i ) => {
		if ( ! c.id ) c.id = `capa-${ i + 1 }`;
	} );
	paletaDe( raiz );
	const formas = capas.map( ( c, i ) => {
		const k = [ ...c.classList ].find( ( x ) => x.startsWith( 'forma-' ) );
		const f = k && k.slice( 6 );
		return NOMBRES.includes( f ) ? f : NOMBRES[ i % NOMBRES.length ];
	} );
	if ( reducir() || ! hayWebGL() ) {
		raiz.classList.add( 'estatico' );
		capas.forEach( ( c ) => c.classList.add( 'encendida' ) );
		return;
	}
	raiz.classList.add( 'activo' );
	const movil = window.matchMedia( '(max-width: 781px), (pointer: coarse)' ).matches;
	const lienzo = raiz.querySelector( '.pragui-capas__lienzo' );
	let campo;
	try {
		campo = crearCampo( lienzo, { movil, paleta: paletaDe( raiz ) } );
	} catch ( e ) {
		raiz.classList.remove( 'activo' );
		raiz.classList.add( 'estatico' );
		capas.forEach( ( c ) => c.classList.add( 'encendida' ) );
		return;
	}
	const lados = capas.map( ( c ) => ( c.classList.contains( 'capa--izquierda' ) ? 1 : c.classList.contains( 'capa--derecha' ) ? -1 : 0 ) );

	/* Índice al costado: un punto por capa */
	const nav = document.createElement( 'nav' );
	nav.className = 'pragui-capas__indice';
	nav.setAttribute( 'aria-label', 'Secciones de la página' );
	const contador = document.createElement( 'p' );
	contador.className = 'pragui-capas__contador';
	contador.setAttribute( 'aria-hidden', 'true' );
	const ol = document.createElement( 'ol' );
	const puntos = capas.map( ( c, i ) => {
		const nombre = c.dataset.etiqueta || c.getAttribute( 'aria-label' ) || c.querySelector( 'h1, h2' )?.textContent.trim() || `Capa ${ i + 1 }`;
		const li = document.createElement( 'li' );
		const a = document.createElement( 'a' );
		a.href = `#${ c.id }`;
		a.innerHTML = '<span class="pragui-capas__punto"></span><span class="pragui-capas__nombre"></span>';
		a.querySelector( '.pragui-capas__nombre' ).textContent = nombre.length > 22 ? nombre.split( /[,.:]/ )[ 0 ] : nombre;
		li.appendChild( a );
		ol.appendChild( li );
		return a;
	} );
	nav.appendChild( ol );
	raiz.append( nav, contador );

	/* Capas más altas que la pantalla: se pegan recién cuando se ve su final */
	let alto = window.innerHeight;
	const topes = capas.map( () => 0 );
	function medirAltos() {
		alto = window.innerHeight;
		capas.forEach( ( c, i ) => {
			const h = c.offsetHeight;
			topes[ i ] = h > alto + 2 ? alto - h : 0;
			c.style.top = `${ topes[ i ] }px`;
		} );
		campo.medir();
	}
	medirAltos();
	new ResizeObserver( medirAltos ).observe( raiz.querySelector( '.pragui-capas__capas' ) );
	window.addEventListener( 'resize', medirAltos );

	/* Cursor: una luz que sigue al mouse (solo con mouse) */
	const raton = { x: 0, y: 0, fuerza: 0, tx: 0, ty: 0, tf: 0 };
	const foco = document.createElement( 'div' );
	foco.className = 'pragui-capas__foco';
	foco.setAttribute( 'aria-hidden', 'true' );
	raiz.appendChild( foco );
	if ( ! movil ) {
		window.addEventListener(
			'pointermove',
			( e ) => {
				raton.tx = ( e.clientX / window.innerWidth ) * 2 - 1;
				raton.ty = -( ( e.clientY / window.innerHeight ) * 2 - 1 );
				raton.tf = 1;
				foco.style.transform = `translate3d(${ e.clientX }px, ${ e.clientY }px, 0)`;
			},
			{ passive: true }
		);
		document.addEventListener( 'pointerleave', () => ( raton.tf = 0 ) );
		raiz.querySelectorAll( '.capa-tarjeta' ).forEach( ( t ) =>
			t.addEventListener(
				'pointermove',
				( e ) => {
					const r = t.getBoundingClientRect();
					t.style.setProperty( '--mx', `${ e.clientX - r.left }px` );
					t.style.setProperty( '--my', `${ e.clientY - r.top }px` );
				},
				{ passive: true }
			)
		);
	} else {
		raiz.classList.add( 'tactil' );
	}

	/* Cuadro a cuadro */
	let enVista = true;
	new IntersectionObserver( ( [ e ] ) => {
		enVista = e.isIntersecting;
		raiz.classList.toggle( 'en-vista', enVista );
		if ( enVista ) pedir();
	} ).observe( raiz );
	document.addEventListener( 'visibilitychange', () => ! document.hidden && pedir() );

	const ultimo = capas.map( () => '' );
	let indiceAnterior = -1;
	let pedido = false;
	const t0 = performance.now();
	function pedir() {
		if ( ! pedido ) {
			pedido = true;
			requestAnimationFrame( cuadro );
		}
	}
	function cuadro( ahora ) {
		pedido = false;
		if ( ! enVista || document.hidden ) return;
		// Leer primero...
		const tops = capas.map( ( c ) => c.getBoundingClientRect().top );
		let actual = 0;
		tops.forEach( ( t, i ) => {
			if ( t <= topes[ i ] + 1 ) actual = i;
		} );
		const sig = Math.min( actual + 1, capas.length - 1 );
		const llegada = sig === actual ? 0 : Math.min( Math.max( 1 - ( tops[ sig ] - topes[ sig ] ) / alto, 0 ), 1 );

		// ...y después escribir: la capa actual se aleja mientras sube la siguiente.
		capas.forEach( ( c, i ) => {
			let estilo = '';
			if ( i < actual ) estilo = 'o';
			else if ( i === actual && llegada > 0 ) estilo = 's' + llegada.toFixed( 3 );
			if ( estilo === ultimo[ i ] ) return;
			ultimo[ i ] = estilo;
			if ( estilo === 'o' ) {
				c.style.opacity = '0';
				c.style.transform = '';
				c.style.filter = '';
			} else if ( estilo ) {
				const k = llegada;
				c.style.opacity = String( Math.max( 0, 1 - k * 1.7 ) );
				c.style.transform = `translate3d(0, ${ -k * 6 }vh, 0) scale(${ 1 - k * 0.07 })`;
				c.style.filter = movil ? '' : `blur(${ ( k * 6 ).toFixed( 1 ) }px)`;
			} else {
				c.style.opacity = '';
				c.style.transform = '';
				c.style.filter = '';
			}
		} );
		capas.forEach( ( c, i ) => {
			if ( ! c.classList.contains( 'encendida' ) && ( i <= actual || ( i === sig && llegada > 0.55 ) ) ) c.classList.add( 'encendida' );
		} );
		const visible = llegada > 0.5 ? sig : actual;
		if ( visible !== indiceAnterior ) {
			indiceAnterior = visible;
			puntos.forEach( ( a, i ) => a.classList.toggle( 'activo', i === visible ) );
			contador.textContent = `${ String( visible + 1 ).padStart( 2, '0' ) } / ${ String( capas.length ).padStart( 2, '0' ) }`;
		}

		raton.x += ( raton.tx - raton.x ) * 0.08;
		raton.y += ( raton.ty - raton.y ) * 0.08;
		raton.fuerza += ( raton.tf - raton.fuerza ) * 0.05;
		const k = llegada * llegada * ( 3 - 2 * llegada );
		const lado = movil ? 0 : lados[ actual ] + ( lados[ sig ] - lados[ actual ] ) * k;
		campo.dibujar( ( ahora - t0 ) / 1000, formas[ actual ], formas[ sig ], llegada, lado, raton );
		pedir();
	}
	pedir();
}

function iniciar() {
	document.querySelectorAll( '.pragui-capas' ).forEach( montar );
}
if ( document.readyState === 'loading' ) document.addEventListener( 'DOMContentLoaded', iniciar );
else iniciar();
