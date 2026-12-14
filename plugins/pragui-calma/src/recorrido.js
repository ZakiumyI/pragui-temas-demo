/*
 * "Recorrido": la página como una película. El paisaje queda fijo de fondo y cada capítulo
 * (un grupo con la clase "capitulo") avanza por el sendero; la niebla se despeja y amanece.
 * Al final del camino está la consulta.
 */
import { reducirMovimiento, hayWebGL } from './glsl.js';
import { crearPaisaje } from './paisaje.js';

export function montarRecorrido( raiz ) {
	const capitulos = [ ...raiz.querySelectorAll( '.pragui-recorrido__capitulos > .capitulo' ) ];
	capitulos.forEach( ( c, i ) => {
		if ( ! c.id ) c.id = `capitulo-${ i + 1 }`;
	} );
	if ( reducirMovimiento() || ! hayWebGL() || ! capitulos.length ) {
		raiz.classList.add( 'estatico' );
		return;
	}
	raiz.classList.add( 'activo' );
	capitulos.filter( ( c ) => c.classList.contains( 'capitulo--palabras' ) ).forEach( prepararPalabras );
	const paisaje = crearPaisaje( raiz, raiz.querySelector( '.pragui-recorrido__lienzo' ), { largo: 150, casa: true } );

	/* Mapa del recorrido: un punto por capítulo */
	const mapa = document.createElement( 'nav' );
	mapa.className = 'pragui-recorrido__mapa';
	mapa.setAttribute( 'aria-label', 'Capítulos de la página' );
	const lista = document.createElement( 'ol' );
	const enlaces = capitulos.map( ( c, i ) => {
		const titulo = c.dataset.etiqueta || c.querySelector( 'h1, h2' )?.textContent.trim() || `Capítulo ${ i + 1 }`;
		const li = document.createElement( 'li' );
		const a = document.createElement( 'a' );
		a.href = `#${ c.id }`;
		a.innerHTML = '<span class="pragui-recorrido__punto"></span><span class="pragui-recorrido__nombre"></span>';
		a.querySelector( '.pragui-recorrido__nombre' ).textContent = i === 0 ? 'Inicio' : titulo.length > 26 ? titulo.split( /[,.:]/ )[ 0 ] : titulo;
		li.appendChild( a );
		lista.appendChild( li );
		return a;
	} );
	mapa.appendChild( lista );
	raiz.appendChild( mapa );

	/* Las tarjetas aparecen al llegar a cada capítulo */
	const io = new IntersectionObserver(
		( entradas ) => entradas.forEach( ( e ) => e.isIntersecting && e.target.classList.add( 'visto' ) ),
		{ threshold: 0.2 }
	);
	capitulos.forEach( ( c ) => io.observe( c ) );

	function medir() {
		const r = raiz.getBoundingClientRect();
		const alto = window.innerHeight;
		const recorrido = r.height - alto;
		const p = recorrido > 0 ? Math.min( Math.max( -r.top / recorrido, 0 ), 1 ) : 0;
		paisaje.setProgreso( p );
		raiz.classList.toggle( 'en-pantalla', r.top < alto * 0.5 && r.bottom > alto * 0.5 );
		// Primero se leen todas las posiciones y después se escriben los estilos (leer y escribir intercalado traba el scroll).
		const rects = capitulos.map( ( c ) => c.getBoundingClientRect() );
		let actual = 0;
		rects.forEach( ( rc, i ) => {
			if ( rc.top < alto * 0.55 ) actual = i;
		} );
		capitulos.forEach( ( c, i ) => {
			const rc = rects[ i ];
			if ( rc.bottom < -alto || rc.top > alto * 2 ) return;
			const t = Math.min( Math.max( ( alto - rc.top ) / ( rc.height + alto ), 0 ), 1 );
			if ( c.classList.contains( 'capitulo--niebla' ) ) niebla( c, t, i === 0 );
			else if ( c.classList.contains( 'capitulo--palabras' ) ) palabras( c, t );
		} );
		enlaces.forEach( ( a, i ) => {
			a.classList.toggle( 'pasado', i < actual );
			if ( i === actual ) a.setAttribute( 'aria-current', 'step' );
			else a.removeAttribute( 'aria-current' );
		} );
	}
	let pedido = false;
	const pedir = () => {
		if ( pedido ) return;
		pedido = true;
		requestAnimationFrame( () => {
			pedido = false;
			medir();
		} );
	};
	window.addEventListener( 'scroll', pedir, { passive: true } );
	window.addEventListener( 'resize', pedir );
	medir();
	// Si se entra con un enlace a mitad de camino (#agendar), el paisaje parte ahí mismo.
	const r = raiz.getBoundingClientRect();
	paisaje.saltar( Math.min( Math.max( -r.top / ( r.height - window.innerHeight ), 0 ), 1 ) );
	raiz.classList.add( 'lista' );
}

/* Aparece desde la niebla entre a1 y a2, se disuelve entre b1 y b2 (progreso local del capítulo, 0 a 1). */
function visibilidad( t, a1, a2, b1, b2 ) {
	if ( t < a2 ) return a1 < 0 ? 1 : Math.min( Math.max( ( t - a1 ) / ( a2 - a1 ), 0 ), 1 );
	if ( t > b1 ) return 1 - Math.min( Math.max( ( t - b1 ) / ( b2 - b1 ), 0 ), 1 );
	return 1;
}

// En el celular no se usa desenfoque: es lo más caro de dibujar y traba el deslizamiento.
const conDesenfoque = ! window.matchMedia( '(max-width: 781px), (pointer: coarse)' ).matches;
function aplicar( el, v, sube ) {
	const clave = Math.round( v * 100 ) + ( sube ? 's' : 'b' );
	if ( el._pragui === clave ) return; // nada cambió: no se toca el estilo
	el._pragui = clave;
	el.style.opacity = v.toFixed( 3 );
	if ( conDesenfoque ) el.style.filter = v > 0.99 ? 'none' : `blur(${ ( ( 1 - v ) * 14 ).toFixed( 1 ) }px)`;
	el.style.transform = `translateY(${ ( ( 1 - v ) * ( sube ? -28 : 28 ) ).toFixed( 1 ) }px) scale(${ ( 0.96 + 0.04 * v ).toFixed( 3 ) })`;
	el.style.visibility = v < 0.01 ? 'hidden' : 'visible';
}

/* Texto que sale de la niebla y se vuelve a disolver */
function niebla( c, t, esPrimero ) {
	const panel = c.querySelector( '.capitulo-panel' );
	if ( ! panel ) return;
	aplicar( panel, esPrimero ? visibilidad( t, -1, 0, 0.62, 0.8 ) : visibilidad( t, 0.18, 0.36, 0.7, 0.86 ), t > 0.5 );
}

/* Motivos como palabras junto al camino: cada una aparece a su turno; al tocarla se abre su frase */
const LUGARES = {
	ancho: [ [ 8, 40 ], [ 66, 33 ], [ 22, 60 ], [ 72, 56 ], [ 6, 78 ], [ 58, 79 ], [ 38, 47 ], [ 40, 70 ] ],
	movil: [ [ 5, 34 ], [ 50, 42 ], [ 8, 53 ], [ 48, 62 ], [ 5, 72 ], [ 50, 80 ], [ 28, 88 ], [ 30, 26 ] ],
};
function prepararPalabras( c ) {
	const items = [ ...c.querySelectorAll( 'li' ) ];
	const movil = window.matchMedia( '(max-width: 781px)' ).matches;
	const lugares = movil ? LUGARES.movil : LUGARES.ancho;
	items.forEach( ( li, i ) => {
		const fuerte = li.querySelector( 'strong' );
		const palabra = ( fuerte ? fuerte.textContent : li.textContent.split( '.' )[ 0 ] ).replace( /[.:]\s*$/, '' ).trim();
		const resto = fuerte ? li.textContent.replace( fuerte.textContent, '' ).trim() : '';
		li.textContent = '';
		const b = document.createElement( 'button' );
		b.type = 'button';
		b.className = 'palabra';
		b.textContent = palabra;
		b.setAttribute( 'aria-expanded', 'false' );
		const p = document.createElement( 'span' );
		p.className = 'palabra-frase';
		p.textContent = resto;
		p.hidden = true;
		b.addEventListener( 'click', () => {
			const abrir = p.hidden;
			items.forEach( ( otro ) => {
				otro.querySelector( '.palabra-frase' ).hidden = true;
				otro.querySelector( '.palabra' ).setAttribute( 'aria-expanded', 'false' );
				otro.classList.remove( 'abierta' );
			} );
			p.hidden = ! abrir;
			b.setAttribute( 'aria-expanded', String( abrir ) );
			li.classList.toggle( 'abierta', abrir );
		} );
		li.append( b, p );
		const [ x, y ] = lugares[ i % lugares.length ];
		li.style.left = `${ x }%`;
		li.style.top = `${ y }%`;
	} );
	c.dataset.palabras = String( items.length );
}
function palabras( c, t ) {
	const cabeza = c.querySelectorAll( '.capitulo-panel > :not(ul):not(ol)' );
	const vTitulo = visibilidad( t, 0.12, 0.26, 0.8, 0.9 );
	cabeza.forEach( ( el ) => aplicar( el, vTitulo, t > 0.5 ) );
	const items = c.querySelectorAll( 'li' );
	const n = items.length;
	items.forEach( ( li, i ) => {
		const inicio = 0.24 + ( i / n ) * 0.36;
		aplicar( li, visibilidad( t, inicio, inicio + 0.07, 0.8, 0.9 ), t > 0.5 );
	} );
}
