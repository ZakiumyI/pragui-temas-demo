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
		let actual = 0;
		capitulos.forEach( ( c, i ) => {
			if ( c.getBoundingClientRect().top < alto * 0.55 ) actual = i;
		} );
		enlaces.forEach( ( a, i ) => {
			a.classList.toggle( 'pasado', i < actual );
			if ( i === actual ) a.setAttribute( 'aria-current', 'step' );
			else a.removeAttribute( 'aria-current' );
		} );
	}
	window.addEventListener( 'scroll', medir, { passive: true } );
	window.addEventListener( 'resize', medir );
	medir();
	// Si se entra con un enlace a mitad de camino (#agendar), el paisaje parte ahí mismo.
	const r = raiz.getBoundingClientRect();
	paisaje.saltar( Math.min( Math.max( -r.top / ( r.height - window.innerHeight ), 0 ), 1 ) );
	raiz.classList.add( 'lista' );
}
