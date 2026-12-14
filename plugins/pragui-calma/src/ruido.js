/* Ruido simplex 2D en JavaScript (Stefan Gustavson, dominio público) con semilla fija. */
const F2 = 0.5 * ( Math.sqrt( 3 ) - 1 );
const G2 = ( 3 - Math.sqrt( 3 ) ) / 6;
const GRAD = [ [ 1, 1 ], [ -1, 1 ], [ 1, -1 ], [ -1, -1 ], [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ];

const perm = new Uint8Array( 512 );
( function () {
	const p = new Uint8Array( 256 ).map( ( _, i ) => i );
	let s = 1337;
	for ( let i = 255; i > 0; i-- ) {
		s = ( s * 16807 ) % 2147483647;
		const j = s % ( i + 1 );
		[ p[ i ], p[ j ] ] = [ p[ j ], p[ i ] ];
	}
	for ( let i = 0; i < 512; i++ ) perm[ i ] = p[ i & 255 ];
} )();

export function simplex2( x, y ) {
	const s = ( x + y ) * F2;
	const i = Math.floor( x + s );
	const j = Math.floor( y + s );
	const t = ( i + j ) * G2;
	const x0 = x - ( i - t );
	const y0 = y - ( j - t );
	const i1 = x0 > y0 ? 1 : 0;
	const j1 = x0 > y0 ? 0 : 1;
	const x1 = x0 - i1 + G2;
	const y1 = y0 - j1 + G2;
	const x2 = x0 - 1 + 2 * G2;
	const y2 = y0 - 1 + 2 * G2;
	const ii = i & 255;
	const jj = j & 255;
	let n = 0;
	for ( const [ xx, yy, g ] of [ [ x0, y0, perm[ ii + perm[ jj ] ] ], [ x1, y1, perm[ ii + i1 + perm[ jj + j1 ] ] ], [ x2, y2, perm[ ii + 1 + perm[ jj + 1 ] ] ] ] ) {
		const tt = 0.5 - xx * xx - yy * yy;
		if ( tt > 0 ) {
			const gr = GRAD[ g & 7 ];
			n += tt * tt * tt * tt * ( gr[ 0 ] * xx + gr[ 1 ] * yy );
		}
	}
	return 70 * n;
}

export function fbm2( x, y ) {
	let v = 0;
	let a = 0.5;
	for ( let i = 0; i < 4; i++ ) {
		v += a * simplex2( x, y );
		x *= 2.03;
		y *= 2.03;
		a *= 0.5;
	}
	return v;
}

/* Números pseudoaleatorios repetibles (para que el bosque salga igual en cada visita). */
export function azar( semilla = 7 ) {
	let s = semilla;
	return () => ( ( s = ( s * 16807 ) % 2147483647 ) / 2147483647 );
}
