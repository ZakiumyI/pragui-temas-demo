/* Texturas generadas por código (no necesitan descargar imágenes) y carga de fotos. */
import * as THREE from 'three';

export function lienzo( w, h, dibujar ) {
	const c = document.createElement( 'canvas' );
	c.width = w;
	c.height = h;
	dibujar( c.getContext( '2d' ), w, h );
	const t = new THREE.CanvasTexture( c );
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}

const repetir = ( t, x, y ) => {
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set( x, y );
	return t;
};

/** Mezcla un color con blanco (k>0) o negro (k<0). */
export function tono( hex, k ) {
	const c = new THREE.Color( hex );
	return k >= 0 ? c.lerp( new THREE.Color( 0xffffff ), k ) : c.lerp( new THREE.Color( 0x000000 ), -k );
}
const css = ( c ) => `#${ c.getHexString() }`;

/* ---------- pisos ---------- */
export function texPiso( p, ancho, fondo ) {
	const c1 = new THREE.Color( p.color1 || '#b98a5a' );
	const c2 = new THREE.Color( p.color2 || '#2b2b2b' );
	if ( p.estilo === 'baldosa' ) {
		const t = lienzo( 256, 256, ( g, w ) => {
			const n = 4, s = w / n;
			for ( let i = 0; i < n; i++ ) for ( let j = 0; j < n; j++ ) {
				g.fillStyle = css( ( i + j ) % 2 ? c2 : c1 );
				g.fillRect( i * s, j * s, s, s );
			}
			g.strokeStyle = 'rgba(0,0,0,.18)';
			for ( let i = 0; i <= n; i++ ) { g.beginPath(); g.moveTo( i * s, 0 ); g.lineTo( i * s, w ); g.moveTo( 0, i * s ); g.lineTo( w, i * s ); g.stroke(); }
		} );
		return repetir( t, ancho / 2, fondo / 2 );
	}
	if ( p.estilo === 'hidraulico' ) {
		const t = lienzo( 256, 256, ( g, w ) => {
			const s = w / 2;
			for ( let i = 0; i < 2; i++ ) for ( let j = 0; j < 2; j++ ) {
				const x = i * s, y = j * s;
				g.fillStyle = css( tono( c1, 0.55 ) );
				g.fillRect( x, y, s, s );
				g.fillStyle = css( c1 );
				g.beginPath();
				g.moveTo( x + s / 2, y + 8 ); g.lineTo( x + s - 8, y + s / 2 ); g.lineTo( x + s / 2, y + s - 8 ); g.lineTo( x + 8, y + s / 2 ); g.closePath(); g.fill();
				g.fillStyle = css( c2 );
				g.beginPath(); g.arc( x + s / 2, y + s / 2, s * 0.16, 0, Math.PI * 2 ); g.fill();
				for ( const [ a, b ] of [ [ 0, 0 ], [ s, 0 ], [ 0, s ], [ s, s ] ] ) { g.beginPath(); g.arc( x + a, y + b, s * 0.2, 0, Math.PI * 2 ); g.fill(); }
				g.strokeStyle = 'rgba(0,0,0,.15)';
				g.strokeRect( x, y, s, s );
			}
		} );
		return repetir( t, ancho / 1.2, fondo / 1.2 );
	}
	if ( p.estilo === 'cemento' ) {
		const t = lienzo( 512, 512, ( g, w ) => {
			g.fillStyle = css( c1 );
			g.fillRect( 0, 0, w, w );
			for ( let i = 0; i < 9000; i++ ) {
				g.fillStyle = `rgba(${ Math.random() < 0.5 ? '0,0,0' : '255,255,255' },${ Math.random() * 0.06 })`;
				g.fillRect( Math.random() * w, Math.random() * w, 3, 3 );
			}
			g.strokeStyle = 'rgba(0,0,0,.12)';
			g.lineWidth = 2;
			g.strokeRect( 0, 0, w, w );
		} );
		return repetir( t, ancho / 3, fondo / 3 );
	}
	// madera (por defecto)
	const t = lienzo( 512, 512, ( g, w, h ) => {
		const tablas = 8;
		for ( let i = 0; i < tablas; i++ ) {
			g.fillStyle = css( tono( c1, ( ( i * 37 ) % 7 ) / 30 - 0.08 ) );
			g.fillRect( 0, ( i * h ) / tablas, w, h / tablas );
			g.fillStyle = 'rgba(40,25,10,.35)';
			g.fillRect( 0, ( ( i + 1 ) * h ) / tablas - 3, w, 3 );
			g.fillRect( ( i * 173 ) % w, ( i * h ) / tablas, 3, h / tablas );
			for ( let k = 0; k < 40; k++ ) {
				g.fillStyle = `rgba(60,35,15,${ 0.03 + Math.random() * 0.05 })`;
				g.fillRect( Math.random() * w, ( i * h ) / tablas + Math.random() * ( h / tablas ), 40 + Math.random() * 120, 1.5 );
			}
		}
	} );
	return repetir( t, ancho / 4, fondo / 3 );
}

/* ---------- paredes ---------- */
export function texPared( p ) {
	const c = new THREE.Color( p.color || '#f1e9db' );
	if ( p.estilo === 'ladrillo' ) {
		return lienzo( 512, 256, ( g, w, h ) => {
			g.fillStyle = css( tono( c, 0.45 ) );
			g.fillRect( 0, 0, w, h );
			const bw = 64, bh = 24;
			for ( let y = 0; y < h; y += bh ) {
				const off = ( y / bh ) % 2 ? bw / 2 : 0;
				for ( let x = -bw; x < w + bw; x += bw ) {
					g.fillStyle = css( tono( c, ( Math.random() - 0.5 ) * 0.18 ) );
					g.fillRect( x + off + 2, y + 2, bw - 4, bh - 4 );
				}
			}
		} );
	}
	if ( p.estilo === 'azulejo' ) return texAzulejos( p.color );
	if ( p.estilo === 'madera' ) return texMadera( p.color );
	return null; // liso: solo color
}

export function texAzulejos( color ) {
	const c = new THREE.Color( color || '#1f4d3a' );
	return lienzo( 512, 256, ( g, w, h ) => {
		g.fillStyle = css( tono( c, -0.3 ) );
		g.fillRect( 0, 0, w, h );
		const fw = 64, fh = 32;
		for ( let y = 0; y < h; y += fh ) {
			const off = ( y / fh ) % 2 ? fw / 2 : 0;
			for ( let x = -fw; x < w + fw; x += fw ) {
				const grd = g.createLinearGradient( 0, y, 0, y + fh );
				grd.addColorStop( 0, css( tono( c, 0.12 ) ) );
				grd.addColorStop( 1, css( c ) );
				g.fillStyle = grd;
				g.fillRect( x + off + 2, y + 2, fw - 4, fh - 4 );
				g.fillStyle = 'rgba(255,255,255,.18)';
				g.fillRect( x + off + 4, y + 4, fw - 12, 3 );
			}
		}
	} );
}

export function texMadera( color ) {
	const c = new THREE.Color( color || '#8a5a36' );
	return lienzo( 256, 256, ( g, w, h ) => {
		const n = 6;
		for ( let i = 0; i < n; i++ ) {
			g.fillStyle = css( tono( c, ( ( i * 31 ) % 5 ) / 25 - 0.08 ) );
			g.fillRect( ( i * w ) / n, 0, w / n, h );
			g.fillStyle = 'rgba(0,0,0,.25)';
			g.fillRect( ( ( i + 1 ) * w ) / n - 2, 0, 2, h );
		}
	} );
}

/** Ajusta la repetición de una textura de pared a un trozo de w x h metros. */
export function texParaTrozo( base, w, h, metrosPorRepeticion = 2 ) {
	const t = base.clone();
	t.needsUpdate = true;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set( w / metrosPorRepeticion, h / ( metrosPorRepeticion / 2 ) );
	return t;
}

/* ---------- carteles ---------- */
export function texPizarra( lineas, titulo ) {
	return lienzo( 1024, 640, ( g, w, h ) => {
		g.fillStyle = '#20251f';
		g.fillRect( 0, 0, w, h );
		for ( let i = 0; i < 2500; i++ ) {
			g.fillStyle = `rgba(255,255,255,${ Math.random() * 0.025 })`;
			g.fillRect( Math.random() * w, Math.random() * h, 2, 2 );
		}
		g.fillStyle = '#f3e6bd';
		g.textAlign = 'center';
		g.font = '400 84px "Young Serif", Georgia, serif';
		g.fillText( titulo, w / 2, 110 );
		g.strokeStyle = 'rgba(243,230,189,.6)';
		g.lineWidth = 3;
		g.beginPath(); g.moveTo( w * 0.3, 140 ); g.lineTo( w * 0.7, 140 ); g.stroke();
		g.font = '500 46px Figtree, system-ui, sans-serif';
		lineas.slice( 0, 5 ).forEach( ( [ nombre, precio ], i ) => {
			const y = 215 + i * 86;
			g.fillStyle = '#f1efe8';
			g.textAlign = 'left';
			g.fillText( nombre, 90, y );
			g.textAlign = 'right';
			g.fillStyle = '#f3e6bd';
			g.fillText( precio, w - 90, y );
			g.fillStyle = 'rgba(241,239,232,.25)';
			const ancho = g.measureText( nombre ).width;
			for ( let x = 90 + ancho + 20; x < w - 90 - 160; x += 16 ) g.fillRect( x, y - 8, 6, 4 );
		} );
	} );
}

export function texLetrero( texto, fondo, color ) {
	return lienzo( 1024, 200, ( g, w, h ) => {
		g.fillStyle = fondo || '#1f4d3a';
		g.fillRect( 0, 0, w, h );
		g.strokeStyle = color || '#f3ecd9';
		g.lineWidth = 10;
		g.strokeRect( 18, 18, w - 36, h - 36 );
		g.fillStyle = color || '#f3ecd9';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		let px = 104;
		g.font = `400 ${ px }px "Young Serif", Georgia, serif`;
		while ( g.measureText( texto ).width > w - 120 && px > 40 ) {
			px -= 6;
			g.font = `400 ${ px }px "Young Serif", Georgia, serif`;
		}
		g.fillText( texto, w / 2, h / 2 + 6 );
	} );
}

/* ---------- exterior ---------- */
export function texCielo( noche ) {
	return lienzo( 64, 512, ( g, w, h ) => {
		const grd = g.createLinearGradient( 0, 0, 0, h );
		if ( noche ) {
			grd.addColorStop( 0, '#070b1c' ); grd.addColorStop( 0.7, '#1b2347' ); grd.addColorStop( 1, '#3b2f4a' );
		} else {
			grd.addColorStop( 0, '#7fb4e6' ); grd.addColorStop( 0.7, '#cfe4f2' ); grd.addColorStop( 1, '#f4e7cf' );
		}
		g.fillStyle = grd;
		g.fillRect( 0, 0, w, h );
		if ( noche ) for ( let i = 0; i < 90; i++ ) {
			g.fillStyle = `rgba(255,255,255,${ 0.3 + Math.random() * 0.7 })`;
			g.fillRect( Math.random() * w, Math.random() * h * 0.6, 1, 1 );
		}
	} );
}

/** Calle genérica: cielo, edificios del frente y vereda. */
export function texCalle( noche ) {
	return lienzo( 1024, 512, ( g, w, h ) => {
		const grd = g.createLinearGradient( 0, 0, 0, h );
		if ( noche ) { grd.addColorStop( 0, '#0a0e22' ); grd.addColorStop( 1, '#2b2747' ); } else { grd.addColorStop( 0, '#8cbbe6' ); grd.addColorStop( 1, '#e9eef2' ); }
		g.fillStyle = grd;
		g.fillRect( 0, 0, w, h );
		let x = 0;
		const tonos = noche ? [ '#1d2236', '#252a40', '#1a1e30' ] : [ '#c9b9a6', '#e3d6c3', '#b7a58f', '#d8c7b2' ];
		while ( x < w ) {
			const bw = 120 + Math.random() * 160, bh = 180 + Math.random() * 230;
			g.fillStyle = tonos[ Math.floor( Math.random() * tonos.length ) ];
			g.fillRect( x, h - 80 - bh, bw - 6, bh );
			for ( let yy = h - 70 - bh + 20; yy < h - 110; yy += 42 ) for ( let xx = x + 14; xx < x + bw - 30; xx += 34 ) {
				g.fillStyle = noche ? ( Math.random() < 0.45 ? '#ffd58a' : '#2a3050' ) : 'rgba(60,80,100,.55)';
				g.fillRect( xx, yy, 18, 24 );
			}
			x += bw;
		}
		g.fillStyle = noche ? '#3a3a44' : '#a9a49a';
		g.fillRect( 0, h - 80, w, 80 );
		g.fillStyle = noche ? '#2a2a32' : '#8d887e';
		g.fillRect( 0, h - 80, w, 10 );
	} );
}

export function texVapor() {
	return lienzo( 64, 64, ( g, w ) => {
		const grd = g.createRadialGradient( w / 2, w / 2, 0, w / 2, w / 2, w / 2 );
		grd.addColorStop( 0, 'rgba(255,255,255,.55)' );
		grd.addColorStop( 1, 'rgba(255,255,255,0)' );
		g.fillStyle = grd;
		g.fillRect( 0, 0, w, w );
	} );
}

/** Carga una foto; llama a listo(textura, ancho/alto) cuando termina. Las fotos se ven en sRGB. */
const cargador = new THREE.TextureLoader();
cargador.setCrossOrigin( 'anonymous' );
export function cargarFoto( url, listo ) {
	if ( ! url ) return;
	cargador.load( url, ( t ) => {
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 4;
		listo( t, t.image.width / t.image.height );
	} );
}
