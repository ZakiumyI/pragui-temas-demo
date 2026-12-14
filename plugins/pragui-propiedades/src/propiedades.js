/* Pragui · Propiedades: formularios, mapa con lista y recorrido 3D. */
import { montarMapa } from './mapa.js';
import { montarRecorrido } from './recorrido.js';

function ruta( api, p ) {
	const u = new URL( api, location.href );
	if ( u.searchParams.has( 'rest_route' ) ) u.searchParams.set( 'rest_route', u.searchParams.get( 'rest_route' ) + p );
	else u.pathname += p;
	return u.toString();
}

/* Formularios "Quiero visitarla" y "Pedir tasación" */
function formulario( form ) {
	const cfg = JSON.parse( form.dataset.config || '{}' );
	const error = form.querySelector( '.prop-form__error' );
	const listo = form.querySelector( '.prop-form__listo' );
	const boton = form.querySelector( 'button[type=submit]' );
	form.addEventListener( 'submit', async ( e ) => {
		e.preventDefault();
		error.hidden = true;
		form.querySelectorAll( '[aria-invalid]' ).forEach( ( x ) => x.removeAttribute( 'aria-invalid' ) );
		const datos = Object.fromEntries( new FormData( form ) );
		datos.tipo = form.dataset.tipo;
		datos.propiedad = form.dataset.propiedad || 0;
		const texto = boton.textContent;
		boton.disabled = true;
		boton.textContent = 'Enviando…';
		try {
			const r = await fetch( ruta( cfg.api, 'consulta' ), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify( datos ) } );
			const j = await r.json();
			if ( ! r.ok ) {
				const campos = ( j.data && j.data.campos ) || {};
				error.textContent = [ j.message || 'No se pudo enviar.' ].concat( Object.values( campos ) ).join( ' ' );
				error.hidden = false;
				Object.keys( campos ).forEach( ( k, n ) => {
					const el = form.elements[ k ];
					if ( el ) {
						el.setAttribute( 'aria-invalid', 'true' );
						if ( ! n ) el.focus();
					}
				} );
				return;
			}
			[ ...form.children ].forEach( ( el ) => el !== listo && ( el.hidden = true ) );
			listo.hidden = false;
			listo.focus();
		} catch ( err ) {
			error.textContent = 'No se pudo conectar. Revisa tu internet e intenta de nuevo' + ( cfg.whatsapp ? ', o escríbeme por WhatsApp.' : '.' );
			error.hidden = false;
		} finally {
			boton.disabled = false;
			boton.textContent = texto;
		}
	} );
}

/* Visor de fotos de la ficha: flechas, teclado y deslizar con el dedo */
function galeria( g ) {
	const enlaces = [ ...g.querySelectorAll( '.prop-galeria__foto' ) ];
	if ( ! enlaces.length ) return;
	const fotos = enlaces.map( ( a ) => ( { src: a.href, alt: a.querySelector( 'img' )?.alt || '' } ) );
	const d = document.createElement( 'dialog' );
	d.className = 'prop-visor';
	d.setAttribute( 'aria-label', 'Fotos de la propiedad' );
	d.innerHTML = '<img alt=""><p class="prop-visor__cuenta" aria-live="polite"></p><button type="button" class="prop-visor__cerrar" aria-label="Cerrar">×</button><button type="button" class="prop-visor__ant" aria-label="Foto anterior">‹</button><button type="button" class="prop-visor__sig" aria-label="Foto siguiente">›</button>';
	document.body.appendChild( d );
	const img = d.querySelector( 'img' );
	let i = 0;
	const mostrar = ( n ) => {
		i = ( n + fotos.length ) % fotos.length;
		img.src = fotos[ i ].src;
		img.alt = fotos[ i ].alt;
		d.querySelector( '.prop-visor__cuenta' ).textContent = `${ i + 1 } de ${ fotos.length }`;
		new Image().src = fotos[ ( i + 1 ) % fotos.length ].src; // precarga la siguiente
	};
	const abrir = ( n ) => {
		mostrar( n );
		d.showModal();
	};
	enlaces.forEach( ( a, n ) =>
		a.addEventListener( 'click', ( e ) => {
			e.preventDefault();
			abrir( n );
		} )
	);
	g.querySelector( '.prop-galeria__todas' )?.addEventListener( 'click', () => abrir( 0 ) );
	d.querySelector( '.prop-visor__cerrar' ).addEventListener( 'click', () => d.close() );
	d.querySelector( '.prop-visor__ant' ).addEventListener( 'click', () => mostrar( i - 1 ) );
	d.querySelector( '.prop-visor__sig' ).addEventListener( 'click', () => mostrar( i + 1 ) );
	d.addEventListener( 'click', ( e ) => e.target === d && d.close() );
	d.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'ArrowLeft' ) mostrar( i - 1 );
		if ( e.key === 'ArrowRight' ) mostrar( i + 1 );
	} );
	let x0 = null;
	d.addEventListener( 'touchstart', ( e ) => ( x0 = e.touches[ 0 ].clientX ), { passive: true } );
	d.addEventListener( 'touchend', ( e ) => {
		if ( x0 === null ) return;
		const dx = e.changedTouches[ 0 ].clientX - x0;
		if ( Math.abs( dx ) > 40 ) mostrar( i + ( dx < 0 ? 1 : -1 ) );
		x0 = null;
	} );
}

const cada = ( sel, fn ) =>
	document.querySelectorAll( sel ).forEach( ( el ) => {
		try {
			fn( el );
		} catch ( e ) {
			console.error( e ); // eslint-disable-line no-console
		}
	} );

cada( '.prop-form', formulario );
cada( '.prop-galeria', galeria );
cada( '.prop-mapa', montarMapa );
cada( '.prop-recorrido', montarRecorrido );
