/* Colores del sitio (variables CSS del tema) y mezclas simples. */
const hex = ( c ) => {
	c = ( c || '' ).trim();
	if ( /^#[0-9a-f]{3}$/i.test( c ) ) c = '#' + [ ...c.slice( 1 ) ].map( ( x ) => x + x ).join( '' );
	return /^#[0-9a-f]{6}$/i.test( c ) ? c : null;
};
const rgb = ( h ) => [ 1, 3, 5 ].map( ( i ) => parseInt( h.slice( i, i + 2 ), 16 ) );
const aHex = ( a ) => '#' + a.map( ( v ) => Math.round( Math.max( 0, Math.min( 255, v ) ) ).toString( 16 ).padStart( 2, '0' ) ).join( '' );

export function mezcla( a, b, t ) {
	const x = rgb( a );
	const y = rgb( b );
	return aHex( x.map( ( v, i ) => v + ( y[ i ] - v ) * t ) );
}
export function luminancia( h ) {
	const [ r, g, b ] = rgb( h ).map( ( v ) => v / 255 );
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function paleta( el ) {
	const cs = getComputedStyle( el );
	const v = ( slug, r ) => hex( cs.getPropertyValue( `--wp--preset--color--${ slug }` ) ) || r;
	const p = {
		base: v( 'base', '#ffffff' ),
		texto: v( 'contraste', '#1b1b1d' ),
		acento: v( 'acento', '#1f4d3a' ),
		sobreAcento: v( 'acento-texto', '#ffffff' ),
		destaque: v( 'destaque', '#c8962e' ),
		suave: v( 'suave', '#eef0ea' ),
		borde: v( 'borde', '#d8dcd2' ),
		apagado: v( 'apagado', '#6b6b70' ),
	};
	p.oscuro = luminancia( p.base ) < 0.35;
	return p;
}
