/* "Camino": una sección con los pasos sobre el paisaje; la niebla se despeja al bajar. */
import { reducirMovimiento, hayWebGL } from './glsl.js';
import { crearPaisaje } from './paisaje.js';

export function montarCamino( raiz ) {
	if ( reducirMovimiento() || ! hayWebGL() ) return; // queda la versión estática (lista de pasos)
	const pasos = [ ...raiz.querySelectorAll( '.pragui-camino__paso' ) ];
	const n = pasos.length;
	raiz.style.setProperty( '--tramos', String( n + 1 ) );
	raiz.classList.add( 'activo' );
	const paisaje = crearPaisaje( raiz, raiz.querySelector( '.pragui-camino__lienzo' ), { largo: 60 } );

	function medir() {
		const r = raiz.getBoundingClientRect();
		const recorrido = r.height - window.innerHeight;
		const p = recorrido > 0 ? Math.min( Math.max( -r.top / recorrido, 0 ), 1 ) : 0;
		paisaje.setProgreso( p );
		const tramo = Math.min( n, Math.floor( p * ( n + 1 ) ) );
		raiz.dataset.tramo = String( tramo );
		pasos.forEach( ( paso, i ) => paso.classList.toggle( 'actual', i === tramo - 1 ) );
	}
	window.addEventListener( 'scroll', medir, { passive: true } );
	medir();
	raiz.classList.add( 'lista' );
}
