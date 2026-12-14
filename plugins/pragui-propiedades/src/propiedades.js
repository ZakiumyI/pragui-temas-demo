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

const cada = ( sel, fn ) =>
	document.querySelectorAll( sel ).forEach( ( el ) => {
		try {
			fn( el );
		} catch ( e ) {
			console.error( e ); // eslint-disable-line no-console
		}
	} );

cada( '.prop-form', formulario );
cada( '.prop-mapa', montarMapa );
cada( '.prop-recorrido', montarRecorrido );
