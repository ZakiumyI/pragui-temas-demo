/* Pragui · Calma: monta "Respira conmigo" y "Camino" donde estén en la página. */
import { montarRespira } from './respira.js';
import { montarCamino } from './camino.js';
import { montarRecorrido } from './recorrido.js';

const montar = ( selector, fn ) =>
	document.querySelectorAll( selector ).forEach( ( el ) => {
		try {
			fn( el );
		} catch ( e ) {
			el.classList.add( 'sin-3d' );
			console.error( e ); // eslint-disable-line no-console
		}
	} );

montar( '.pragui-respira', montarRespira );
montar( '.pragui-camino', montarCamino );
montar( '.pragui-recorrido', montarRecorrido );

export { montarRespira, montarCamino, montarRecorrido };
