/*
 * Formaciones del campo de partículas. Cada una devuelve N posiciones (x, y, z) en un radio de ~6 unidades,
 * más una "luz" por partícula (0..1) que el shader usa para el brillo: el núcleo de una galaxia brilla más que sus brazos.
 */

// Aleatorio con semilla, para que la misma forma salga igual en cada visita.
function azar( semilla ) {
	let s = semilla >>> 0;
	return () => {
		s = ( s + 0x6d2b79f5 ) >>> 0;
		let t = s;
		t = Math.imul( t ^ ( t >>> 15 ), t | 1 );
		t ^= t + Math.imul( t ^ ( t >>> 7 ), t | 61 );
		return ( ( t ^ ( t >>> 14 ) ) >>> 0 ) / 4294967296;
	};
}
const gauss = ( r ) => {
	const u = Math.max( r(), 1e-7 );
	return Math.sqrt( -2 * Math.log( u ) ) * Math.cos( 6.2831853 * r() );
};
// Esfera de Plummer (el perfil clásico de un cúmulo estelar), recortada.
const plummer = ( r, a ) => {
	const u = 0.02 + r() * 0.96;
	const rad = Math.min( a / Math.sqrt( Math.pow( u, -2 / 3 ) - 1 ), a * 6 );
	const c = 2 * r() - 1;
	const f = 6.2831853 * r();
	const s = Math.sqrt( 1 - c * c );
	return [ rad * s * Math.cos( f ), rad * c, rad * s * Math.sin( f ), rad ];
};

const FORMAS = {
	/* Espiral de dos brazos con bulbo central */
	galaxia( n, r ) {
		const p = new Float32Array( n * 3 );
		const l = new Float32Array( n );
		for ( let i = 0; i < n; i++ ) {
			let x, y, z, luz;
			if ( r() < 0.22 ) {
				const rad = Math.abs( gauss( r ) ) * 0.75;
				const c = 2 * r() - 1;
				const f = 6.2831853 * r();
				const s = Math.sqrt( 1 - c * c );
				x = rad * s * Math.cos( f );
				y = rad * c * 0.55;
				z = rad * s * Math.sin( f );
				luz = 1 - Math.min( rad / 1.6, 0.6 );
			} else {
				const rad = 0.6 + Math.pow( r(), 0.8 ) * 6.2;
				const brazo = r() < 0.5 ? 0 : Math.PI;
				const ang = brazo + Math.log( rad ) * 2.6 + gauss( r ) * ( 0.22 + 0.05 * rad );
				x = Math.cos( ang ) * rad;
				z = Math.sin( ang ) * rad;
				y = gauss( r ) * 0.12 * ( 1 + rad * 0.08 );
				luz = 0.35 + 0.5 * Math.exp( -rad * 0.25 ) + ( r() < 0.04 ? 0.5 : 0 );
			}
			p.set( [ x, y, z ], i * 3 );
			l[ i ] = luz;
		}
		return { p, l };
	},

	/* Una galaxia enana ultracompacta con cúmulos estelares a punto de fundirse */
	cumulo( n, r ) {
		const p = new Float32Array( n * 3 );
		const l = new Float32Array( n );
		const satelites = [
			[ 3.4, 0.6, 1.2, 0.35 ],
			[ -2.6, -0.8, 2.6, 0.3 ],
			[ -1.8, 1.1, -3.2, 0.28 ],
			[ 2.2, -1.2, -2.4, 0.25 ],
		];
		for ( let i = 0; i < n; i++ ) {
			const k = r();
			let x, y, z, rad;
			if ( k < 0.6 ) {
				[ x, y, z, rad ] = plummer( r, 0.55 );
				l[ i ] = 0.45 + 0.55 * Math.exp( -rad * 1.4 );
			} else if ( k < 0.88 ) {
				const s = satelites[ Math.floor( r() * satelites.length ) ];
				[ x, y, z, rad ] = plummer( r, s[ 3 ] );
				x += s[ 0 ];
				y += s[ 1 ];
				z += s[ 2 ];
				l[ i ] = 0.45 + 0.5 * Math.exp( -rad * 3 );
			} else {
				// Puente de estrellas arrancadas por la marea, entre el núcleo y los cúmulos
				const s = satelites[ Math.floor( r() * satelites.length ) ];
				const t = r();
				x = s[ 0 ] * t + gauss( r ) * 0.25;
				y = s[ 1 ] * t + gauss( r ) * 0.25;
				z = s[ 2 ] * t + gauss( r ) * 0.25;
				l[ i ] = 0.25;
			}
			p.set( [ x * 1.1, y * 1.1, z * 1.1 ], i * 3 );
		}
		return { p, l };
	},

	/* Un bloque de hilos de GPU (cubo de nodos) sobre un piso de líneas de datos */
	reticula( n, r ) {
		const p = new Float32Array( n * 3 );
		const l = new Float32Array( n );
		const lado = 12;
		for ( let i = 0; i < n; i++ ) {
			let x, y, z;
			if ( i % 5 < 2 ) {
				// Aristas del cubo de nodos: puntos sobre las líneas de la grilla 3D
				const a = Math.floor( r() * lado ) / ( lado - 1 ) - 0.5;
				const b = Math.floor( r() * lado ) / ( lado - 1 ) - 0.5;
				const c = r() - 0.5;
				const eje = Math.floor( r() * 3 );
				[ x, y, z ] = eje === 0 ? [ c, a, b ] : eje === 1 ? [ a, c, b ] : [ a, b, c ];
				x *= 3.4;
				y = y * 3.4 + 0.6;
				z *= 3.4;
				l[ i ] = 0.85;
			} else {
				// Piso: líneas paralelas en dos direcciones
				const linea = Math.round( ( r() - 0.5 ) * 30 ) / 30;
				const largo = r() - 0.5;
				const dir = r() < 0.5;
				x = ( dir ? linea : largo ) * 15;
				z = ( dir ? largo : linea ) * 15;
				y = -2.6;
				l[ i ] = 0.5;
			}
			p.set( [ x, y, z ], i * 3 );
		}
		return { p, l };
	},

	/* Órbitas inclinadas, una por proyecto */
	anillo( n, r ) {
		const p = new Float32Array( n * 3 );
		const l = new Float32Array( n );
		const orbitas = 6;
		for ( let i = 0; i < n; i++ ) {
			const o = i % ( orbitas + 1 );
			let x, y, z;
			if ( o === orbitas ) {
				// Estrella central
				const rad = Math.abs( gauss( r ) ) * 0.35;
				const c = 2 * r() - 1;
				const f = 6.2831853 * r();
				const s = Math.sqrt( 1 - c * c );
				[ x, y, z ] = [ rad * s * Math.cos( f ), rad * c, rad * s * Math.sin( f ) ];
				l[ i ] = 1;
			} else {
				const rad = 1.4 + o * 0.85;
				const ang = 6.2831853 * r();
				const incl = ( o % 2 ? 1 : -1 ) * 0.08 * o;
				x = Math.cos( ang ) * rad + gauss( r ) * 0.04;
				z = Math.sin( ang ) * rad * 0.97 + gauss( r ) * 0.04;
				y = z * incl + gauss( r ) * 0.03;
				// Un "planeta" por órbita: un grumo brillante
				const planeta = Math.abs( ( ( ang + o * 1.7 ) % 6.2831853 ) - 3.14 ) < 0.08;
				l[ i ] = planeta ? 1 : 0.3;
			}
			p.set( [ x, y, z ], i * 3 );
		}
		return { p, l };
	},

	/* Un planeta de puntos: paralelos y meridianos */
	esfera( n, r ) {
		const p = new Float32Array( n * 3 );
		const l = new Float32Array( n );
		const R = 3.6;
		for ( let i = 0; i < n; i++ ) {
			let lat, lon;
			if ( r() < 0.5 ) {
				lat = ( Math.round( ( r() - 0.5 ) * 14 ) / 14 ) * Math.PI;
				lon = r() * 6.2831853;
			} else {
				lon = ( Math.round( r() * 18 ) / 18 ) * 6.2831853;
				lat = ( r() - 0.5 ) * Math.PI;
			}
			const rr = R + gauss( r ) * 0.02;
			p.set( [ rr * Math.cos( lat ) * Math.cos( lon ), rr * Math.sin( lat ), rr * Math.cos( lat ) * Math.sin( lon ) ], i * 3 );
			l[ i ] = 0.3 + 0.4 * Math.pow( Math.abs( Math.cos( lat ) ), 3 );
		}
		return { p, l };
	},

	/* Campo de estrellas para viajar entre ellas */
	estrellas( n, r ) {
		const p = new Float32Array( n * 3 );
		const l = new Float32Array( n );
		for ( let i = 0; i < n; i++ ) {
			p.set( [ ( r() - 0.5 ) * 22, ( r() - 0.5 ) * 14, ( r() - 0.5 ) * 26 ], i * 3 );
			l[ i ] = Math.pow( r(), 3 );
		}
		return { p, l };
	},
};

export const NOMBRES = Object.keys( FORMAS );

/* Cómo se mueve cada forma: giro (rotación diferencial), pulso (ondas que recorren el piso), viaje (las estrellas vienen hacia ti) y cámara (inclinación y distancia). */
export const MOVIMIENTO = {
	galaxia: { giro: 0.22, pulso: 0, viaje: 0, inclinacion: 1.0, distancia: 11.5, tamano: 1 },
	cumulo: { giro: 0.12, pulso: 0, viaje: 0, inclinacion: 0.35, distancia: 12, tamano: 1 },
	reticula: { giro: 0.05, pulso: 1, viaje: 0, inclinacion: 0.42, distancia: 13, tamano: 0.9 },
	anillo: { giro: 0.16, pulso: 0, viaje: 0, inclinacion: 0.55, distancia: 12.5, tamano: 1 },
	esfera: { giro: 0.1, pulso: 0, viaje: 0, inclinacion: 0.3, distancia: 11, tamano: 0.9 },
	estrellas: { giro: 0, pulso: 0, viaje: 1, inclinacion: 0, distancia: 9, tamano: 1.1 },
};

const cache = {};
export function forma( nombre, n ) {
	const k = nombre + n;
	if ( ! cache[ k ] ) {
		const fn = FORMAS[ nombre ] || FORMAS.galaxia;
		cache[ k ] = fn( n, azar( 7 + NOMBRES.indexOf( nombre ) * 101 ) );
	}
	return cache[ k ];
}
