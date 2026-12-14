/**
 * Pragui · Escena 3D del local (café).
 * Diorama del local modelado por código con three.js. Se monta en cada
 * elemento .pragui-escena de la página y lee su configuración de data-config.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const VERDE = 0x1f4d3a;
const LATON = 0xc8962e;

/* ---------------- utilidades ---------------- */

function lienzo( w, h, dibujar ) {
	const c = document.createElement( 'canvas' );
	c.width = w;
	c.height = h;
	dibujar( c.getContext( '2d' ), w, h );
	const t = new THREE.CanvasTexture( c );
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}

function caja( w, h, d, mat, r = 0 ) {
	const g = r > 0 ? new RoundedBoxGeometry( w, h, d, 3, r ) : new THREE.BoxGeometry( w, h, d );
	const m = new THREE.Mesh( g, mat );
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}

function cilindro( rt, rb, h, mat, seg = 24 ) {
	const m = new THREE.Mesh( new THREE.CylinderGeometry( rt, rb, h, seg ), mat );
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}

const est = ( color, rough = 0.7, metal = 0 ) => new THREE.MeshStandardMaterial( { color, roughness: rough, metalness: metal } );
const suave = ( t ) => t * t * ( 3 - 2 * t );

/* ---------------- texturas ---------------- */

function texPiso() {
	const t = lienzo( 512, 512, ( g, w, h ) => {
		const tablas = 8;
		for ( let i = 0; i < tablas; i++ ) {
			const tono = 120 + ( ( i * 37 ) % 30 );
			g.fillStyle = `rgb(${ tono + 40 },${ tono },${ tono - 45 })`;
			g.fillRect( 0, ( i * h ) / tablas, w, h / tablas );
			g.fillStyle = 'rgba(40,25,10,.35)';
			g.fillRect( 0, ( ( i + 1 ) * h ) / tablas - 3, w, 3 );
			const corte = ( ( i * 173 ) % w );
			g.fillRect( corte, ( i * h ) / tablas, 3, h / tablas );
			for ( let k = 0; k < 40; k++ ) {
				g.fillStyle = `rgba(60,35,15,${ 0.03 + Math.random() * 0.05 })`;
				g.fillRect( Math.random() * w, ( i * h ) / tablas + Math.random() * ( h / tablas ), 40 + Math.random() * 120, 1.5 );
			}
		}
	} );
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set( 2, 2 );
	return t;
}

function texAzulejos() {
	const t = lienzo( 512, 256, ( g, w, h ) => {
		g.fillStyle = '#163a2b';
		g.fillRect( 0, 0, w, h );
		const fw = 64, fh = 32;
		for ( let y = 0; y < h; y += fh ) {
			const off = ( y / fh ) % 2 ? fw / 2 : 0;
			for ( let x = -fw; x < w + fw; x += fw ) {
				const grd = g.createLinearGradient( 0, y, 0, y + fh );
				grd.addColorStop( 0, '#2f6b50' );
				grd.addColorStop( 1, '#1f4d3a' );
				g.fillStyle = grd;
				g.fillRect( x + off + 2, y + 2, fw - 4, fh - 4 );
				g.fillStyle = 'rgba(255,255,255,.18)';
				g.fillRect( x + off + 4, y + 4, fw - 12, 3 );
			}
		}
	} );
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set( 6, 1 );
	return t;
}

function texPizarra( lineas, titulo ) {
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
		g.beginPath();
		g.moveTo( w * 0.3, 140 );
		g.lineTo( w * 0.7, 140 );
		g.stroke();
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

function texLetrero( texto ) {
	return lienzo( 1024, 200, ( g, w, h ) => {
		g.fillStyle = '#1f4d3a';
		g.fillRect( 0, 0, w, h );
		g.strokeStyle = '#f3ecd9';
		g.lineWidth = 10;
		g.strokeRect( 18, 18, w - 36, h - 36 );
		g.fillStyle = '#f3ecd9';
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.font = '400 104px "Young Serif", Georgia, serif';
		g.fillText( texto, w / 2, h / 2 + 6 );
	} );
}

function texCielo( noche ) {
	return lienzo( 64, 512, ( g, w, h ) => {
		const grd = g.createLinearGradient( 0, 0, 0, h );
		if ( noche ) {
			grd.addColorStop( 0, '#070b1c' );
			grd.addColorStop( 0.7, '#1b2347' );
			grd.addColorStop( 1, '#3b2f4a' );
		} else {
			grd.addColorStop( 0, '#7fb4e6' );
			grd.addColorStop( 0.7, '#cfe4f2' );
			grd.addColorStop( 1, '#f4e7cf' );
		}
		g.fillStyle = grd;
		g.fillRect( 0, 0, w, h );
		if ( noche ) {
			for ( let i = 0; i < 90; i++ ) {
				g.fillStyle = `rgba(255,255,255,${ 0.3 + Math.random() * 0.7 })`;
				g.fillRect( Math.random() * w, Math.random() * h * 0.6, 1, 1 );
			}
		}
	} );
}

function texVapor() {
	return lienzo( 64, 64, ( g, w ) => {
		const grd = g.createRadialGradient( w / 2, w / 2, 0, w / 2, w / 2, w / 2 );
		grd.addColorStop( 0, 'rgba(255,255,255,.55)' );
		grd.addColorStop( 1, 'rgba(255,255,255,0)' );
		g.fillStyle = grd;
		g.fillRect( 0, 0, w, w );
	} );
}

/* ---------------- piezas del local ---------------- */

function taza( conPlato = true ) {
	const g = new THREE.Group();
	const loza = est( 0xf4efe6, 0.35 );
	const c = cilindro( 0.075, 0.06, 0.1, loza );
	c.position.y = 0.05;
	g.add( c );
	const cafe = new THREE.Mesh( new THREE.CircleGeometry( 0.068, 24 ), est( 0x6b4226, 0.3 ) );
	cafe.rotation.x = -Math.PI / 2;
	cafe.position.y = 0.095;
	g.add( cafe );
	const asa = new THREE.Mesh( new THREE.TorusGeometry( 0.035, 0.01, 8, 16, Math.PI * 1.2 ), loza );
	asa.position.set( 0.085, 0.05, 0 );
	asa.rotation.z = -Math.PI * 0.6;
	g.add( asa );
	if ( conPlato ) {
		const p = cilindro( 0.12, 0.1, 0.012, loza );
		g.add( p );
	}
	return g;
}

function silla( mat ) {
	const g = new THREE.Group();
	const asiento = cilindro( 0.21, 0.21, 0.04, mat );
	asiento.position.y = 0.46;
	g.add( asiento );
	for ( const [ x, z ] of [ [ 0.13, 0.13 ], [ -0.13, 0.13 ], [ 0.13, -0.13 ], [ -0.13, -0.13 ] ] ) {
		const p = cilindro( 0.015, 0.018, 0.46, mat, 8 );
		p.position.set( x, 0.23, z );
		g.add( p );
	}
	const resp = new THREE.Mesh( new THREE.TorusGeometry( 0.19, 0.018, 8, 24, Math.PI ), mat );
	resp.position.set( 0, 0.72, -0.16 );
	resp.castShadow = true;
	g.add( resp );
	for ( const x of [ -0.17, 0.17 ] ) {
		const v = cilindro( 0.015, 0.015, 0.28, mat, 8 );
		v.position.set( x, 0.6, -0.17 );
		g.add( v );
	}
	return g;
}

function mesa( matMadera, matHierro ) {
	const g = new THREE.Group();
	const cub = cilindro( 0.42, 0.42, 0.04, matMadera, 40 );
	cub.position.y = 0.74;
	g.add( cub );
	const pata = cilindro( 0.04, 0.05, 0.72, matHierro, 12 );
	pata.position.y = 0.37;
	g.add( pata );
	const base = cilindro( 0.22, 0.25, 0.03, matHierro, 24 );
	base.position.y = 0.015;
	g.add( base );
	return g;
}

function planta( alto = 1.3 ) {
	const g = new THREE.Group();
	const mac = cilindro( 0.2, 0.15, 0.36, est( 0xb5643c, 0.8 ) );
	mac.position.y = 0.18;
	g.add( mac );
	const hoja = est( 0x3f7d4a, 0.6 );
	const hoja2 = est( 0x2f6a3c, 0.6 );
	for ( let i = 0; i < 9; i++ ) {
		const a = ( i / 9 ) * Math.PI * 2;
		const h = new THREE.Mesh( new THREE.SphereGeometry( 0.22, 12, 8 ), i % 2 ? hoja : hoja2 );
		h.scale.set( 0.45, 1.25, 0.2 );
		const r = 0.12 + ( i % 3 ) * 0.04;
		h.position.set( Math.cos( a ) * r, 0.5 + ( alto - 0.6 ) * ( 0.5 + ( i % 4 ) * 0.15 ), Math.sin( a ) * r );
		h.rotation.set( Math.sin( a ) * 0.5, -a, Math.cos( a ) * 0.5 );
		h.castShadow = true;
		g.add( h );
	}
	return g;
}

function lampara( matMetal ) {
	const g = new THREE.Group();
	const cable = cilindro( 0.006, 0.006, 1.2, est( 0x111111 ), 6 );
	cable.position.y = 0.6;
	g.add( cable );
	const pantalla = new THREE.Mesh( new THREE.ConeGeometry( 0.22, 0.2, 32, 1, true ), matMetal );
	pantalla.material.side = THREE.DoubleSide;
	pantalla.castShadow = true;
	g.add( pantalla );
	const foco = new THREE.Mesh( new THREE.SphereGeometry( 0.06, 16, 12 ), new THREE.MeshStandardMaterial( { color: 0xfff1cc, emissive: 0xffc875, emissiveIntensity: 2 } ) );
	foco.position.y = -0.08;
	g.add( foco );
	g.userData.foco = foco;
	return g;
}

function maquinaEspresso() {
	const g = new THREE.Group();
	const cromo = est( 0xd8dadc, 0.18, 1 );
	const verde = est( VERDE, 0.35, 0.2 );
	const cuerpo = caja( 0.9, 0.42, 0.5, verde, 0.05 );
	cuerpo.position.y = 0.21;
	g.add( cuerpo );
	const tapa = caja( 0.92, 0.04, 0.52, cromo, 0.015 );
	tapa.position.y = 0.44;
	g.add( tapa );
	const panel = caja( 0.8, 0.12, 0.02, cromo, 0.01 );
	panel.position.set( 0, 0.32, 0.255 );
	g.add( panel );
	for ( const x of [ -0.22, 0.22 ] ) {
		const grupo = cilindro( 0.05, 0.05, 0.08, cromo, 16 );
		grupo.position.set( x, 0.15, 0.26 );
		g.add( grupo );
		const porta = caja( 0.04, 0.03, 0.18, est( 0x1a1a1a, 0.5 ), 0.01 );
		porta.position.set( x + 0.05, 0.11, 0.36 );
		porta.rotation.y = 0.4;
		g.add( porta );
		const t = taza( false );
		t.scale.setScalar( 0.8 );
		t.position.set( x, 0.0, 0.3 );
		g.add( t );
	}
	for ( const x of [ -0.32, 0.0, 0.32 ] ) {
		const m = cilindro( 0.025, 0.025, 0.02, est( LATON, 0.3, 1 ), 12 );
		m.rotation.x = Math.PI / 2;
		m.position.set( x, 0.33, 0.27 );
		g.add( m );
	}
	return g;
}

function molino() {
	const g = new THREE.Group();
	const negro = est( 0x1d1d1f, 0.45, 0.3 );
	const base = caja( 0.18, 0.32, 0.22, negro, 0.03 );
	base.position.y = 0.16;
	g.add( base );
	const tolva = cilindro( 0.1, 0.05, 0.22, new THREE.MeshPhysicalMaterial( { color: 0xffffff, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.55 } ) );
	tolva.position.y = 0.43;
	g.add( tolva );
	const granos = cilindro( 0.085, 0.05, 0.14, est( 0x3b2314, 0.8 ) );
	granos.position.y = 0.39;
	g.add( granos );
	return g;
}

function vitrina() {
	const g = new THREE.Group();
	const madera = est( 0x6e4a2f, 0.6 );
	const base = caja( 0.9, 0.06, 0.45, madera, 0.01 );
	base.position.y = 0.03;
	g.add( base );
	const vidrio = new THREE.Mesh(
		new RoundedBoxGeometry( 0.9, 0.36, 0.45, 2, 0.02 ),
		new THREE.MeshPhysicalMaterial( { color: 0xffffff, roughness: 0.05, transmission: 0.9, thickness: 0.02, transparent: true, opacity: 0.25 } )
	);
	vidrio.position.y = 0.24;
	g.add( vidrio );
	const masa = est( 0xd4974b, 0.55 );
	for ( let i = 0; i < 6; i++ ) {
		const cr = new THREE.Mesh( new THREE.TorusGeometry( 0.045, 0.03, 10, 18, Math.PI * 1.25 ), masa );
		cr.rotation.x = -Math.PI / 2;
		cr.rotation.z = i;
		cr.position.set( -0.3 + ( i % 3 ) * 0.3, 0.1, i < 3 ? -0.08 : 0.1 );
		cr.castShadow = true;
		g.add( cr );
	}
	return g;
}

function reloj() {
	const g = new THREE.Group();
	const aro = new THREE.Mesh( new THREE.TorusGeometry( 0.34, 0.035, 12, 48 ), est( 0x1d1d1f, 0.4, 0.6 ) );
	g.add( aro );
	const esfera = new THREE.Mesh(
		new THREE.CircleGeometry( 0.33, 48 ),
		new THREE.MeshStandardMaterial( {
			map: lienzo( 256, 256, ( c, w ) => {
				c.fillStyle = '#f7f3e8';
				c.fillRect( 0, 0, w, w );
				c.fillStyle = '#1d1d1f';
				for ( let i = 0; i < 60; i++ ) {
					c.save();
					c.translate( w / 2, w / 2 );
					c.rotate( ( i / 60 ) * Math.PI * 2 );
					c.fillRect( -1.5, -w / 2 + 10, i % 5 ? 3 : 7, i % 5 ? 10 : 22 );
					c.restore();
				}
			} ),
			roughness: 0.6,
		} )
	);
	esfera.position.z = 0.005;
	g.add( esfera );
	const mano = ( largo, grosor, color ) => {
		const piv = new THREE.Group();
		const m = new THREE.Mesh( new THREE.BoxGeometry( grosor, largo, 0.01 ), est( color, 0.5 ) );
		m.position.y = largo / 2 - 0.03;
		piv.add( m );
		piv.position.z = 0.02;
		g.add( piv );
		return piv;
	};
	g.userData.hora = mano( 0.18, 0.025, 0x1d1d1f );
	g.userData.min = mano( 0.27, 0.016, 0x1d1d1f );
	g.userData.seg = mano( 0.29, 0.006, 0xb23a2a );
	return g;
}

function tren( matVentanas ) {
	const g = new THREE.Group();
	const cuerpo = caja( 0.95, 1.25, 11, est( 0xd9d4c7, 0.5, 0.2 ), 0.12 );
	cuerpo.position.y = 0.95;
	g.add( cuerpo );
	const franja = caja( 0.97, 0.18, 11.02, est( VERDE, 0.4 ) );
	franja.position.y = 0.55;
	g.add( franja );
	for ( let z = -5; z <= 5; z += 1.1 ) {
		const v = new THREE.Mesh( new THREE.PlaneGeometry( 0.7, 0.42 ), matVentanas );
		v.position.set( 0.481, 1.12, z );
		v.rotation.y = Math.PI / 2;
		g.add( v );
	}
	return g;
}

/* ---------------- escena ---------------- */

const PUNTOS_ESCENA = {
	barra: { pos: [ 1.9, 1.45, -2.3 ], cam: [ 2.6, 2.3, 1.6 ], mira: [ 1.9, 1.3, -2.3 ] },
	pizarra: { pos: [ 1.9, 2.35, -2.9 ], cam: [ 1.9, 2.2, 1.4 ], mira: [ 1.9, 2.2, -2.9 ] },
	ventana: { pos: [ -3.9, 1.8, 0 ], cam: [ 1.2, 2.1, 1.6 ], mira: [ -4, 1.7, 0 ] },
	reloj: { pos: [ -0.7, 2.5, -2.88 ], cam: [ -0.4, 2.2, 0.8 ], mira: [ -0.7, 2.4, -2.9 ] },
	mesa: { pos: [ -1.5, 0.95, 0.8 ], cam: [ 1.4, 2.3, 4.2 ], mira: [ -1.2, 0.8, 0.8 ] },
};

export function montar( raiz ) {
	const pedirCuadro = () => {};
	const cfg = JSON.parse( raiz.dataset.config || '{}' );
	const lienzoEl = raiz.querySelector( '.pragui-escena__lienzo' );
	const reducir = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	let renderer;
	try {
		renderer = new THREE.WebGLRenderer( { antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' } );
	} catch ( e ) {
		raiz.classList.add( 'sin-webgl' );
		return;
	}
	const movil = window.matchMedia( '(max-width: 700px)' ).matches;
	renderer.setPixelRatio( Math.min( window.devicePixelRatio, movil ? 1.5 : 1.75 ) );
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	lienzoEl.appendChild( renderer.domElement );

	const escena = new THREE.Scene();
	const pmrem = new THREE.PMREMGenerator( renderer );
	escena.environment = pmrem.fromScene( new RoomEnvironment(), 0.04 ).texture;
	escena.environmentIntensity = 0.35;

	const camara = new THREE.PerspectiveCamera( 32, 1, 0.1, 100 );
	const CAM_INICIO = new THREE.Vector3( 8.6, 6.4, 9.4 );
	const MIRA_INICIO = new THREE.Vector3( -0.3, 1.1, -0.4 );
	camara.position.copy( reducir ? CAM_INICIO : CAM_INICIO.clone().multiplyScalar( 1.6 ) );

	/* materiales */
	const madera = est( 0x8a5a36, 0.55 );
	const maderaOsc = est( 0x4a3020, 0.6 );
	const hierro = est( 0x1f1f22, 0.45, 0.7 );
	const pared = est( 0xf1e9db, 0.9 );
	const laton = est( LATON, 0.28, 1 );

	/* base y piso */
	const base = caja( 8.4, 0.3, 6.4, est( 0x2a211b, 0.8 ) );
	base.position.y = -0.15;
	escena.add( base );
	const piso = new THREE.Mesh( new THREE.PlaneGeometry( 8, 6 ), new THREE.MeshStandardMaterial( { map: texPiso(), roughness: 0.55 } ) );
	piso.rotation.x = -Math.PI / 2;
	piso.position.y = 0.002;
	piso.receiveShadow = true;
	escena.add( piso );
	const alfombra = caja( 2.2, 0.01, 1.5, est( 0xb7573a, 0.95 ) );
	alfombra.position.set( -1.5, 0.008, 0.8 );
	escena.add( alfombra );

	/* pared del fondo, con azulejos abajo */
	const fondo = caja( 8, 3.4, 0.15, pared );
	fondo.position.set( 0, 1.7, -3.075 );
	escena.add( fondo );
	const az = new THREE.Mesh( new THREE.PlaneGeometry( 8, 1.1 ), new THREE.MeshStandardMaterial( { map: texAzulejos(), roughness: 0.25, metalness: 0.05 } ) );
	az.position.set( 0, 0.55, -2.995 );
	az.receiveShadow = true;
	escena.add( az );
	const moldura = caja( 8, 0.05, 0.05, laton );
	moldura.position.set( 0, 1.12, -2.97 );
	escena.add( moldura );

	/* pared izquierda con ventana al andén */
	const izq = new THREE.Group();
	const pz = ( w, h, y, z ) => {
		const p = caja( 0.15, h, w, pared );
		p.position.set( 0, y, z );
		izq.add( p );
	};
	pz( 6, 0.9, 0.45, 0 );
	pz( 6, 0.8, 3.0, 0 );
	pz( 1.8, 1.7, 1.75, -2.1 );
	pz( 1.8, 1.7, 1.75, 2.1 );
	const azIzq = new THREE.Mesh( new THREE.PlaneGeometry( 6, 0.9 ), new THREE.MeshStandardMaterial( { map: texAzulejos(), roughness: 0.25 } ) );
	azIzq.rotation.y = Math.PI / 2;
	azIzq.position.set( 0.08, 0.45, 0 );
	izq.add( azIzq );
	for ( const [ w, h, y, z ] of [ [ 2.5, 0.08, 0.9, 0 ], [ 2.5, 0.08, 2.6, 0 ], [ 0.08, 1.7, 1.75, -1.21 ], [ 0.08, 1.7, 1.75, 1.21 ], [ 0.05, 1.7, 1.75, 0 ], [ 2.4, 0.04, 1.9, 0 ] ] ) {
		const f = caja( 0.18, h, w, est( 0x1d1d1f, 0.5, 0.4 ) );
		f.position.set( 0, y, z );
		izq.add( f );
	}
	izq.position.x = -4.075;
	escena.add( izq );
	const letrero = new THREE.Mesh( new THREE.PlaneGeometry( 2.2, 0.43 ), new THREE.MeshStandardMaterial( { map: texLetrero( cfg.nombre || 'Café Andén' ), roughness: 0.3, metalness: 0.1 } ) );
	letrero.rotation.y = Math.PI / 2;
	letrero.position.set( -3.99, 3.0, 0 );
	escena.add( letrero );

	/* afuera: andén, vías, cielo y tren */
	const afuera = new THREE.Group();
	const anden = caja( 2.4, 0.9, 14, est( 0x8d8a83, 0.9 ) );
	anden.position.set( -5.4, 0.45, 0 );
	afuera.add( anden );
	const linea = caja( 0.12, 0.01, 14, est( 0xf2c230, 0.6 ) );
	linea.position.set( -6.35, 0.905, 0 );
	afuera.add( linea );
	const vias = caja( 2.2, 0.2, 30, est( 0x4b4540, 1 ) );
	vias.position.set( -7.7, 0.1, 0 );
	afuera.add( vias );
	for ( const x of [ -7.3, -8.1 ] ) {
		const riel = caja( 0.06, 0.08, 30, hierro );
		riel.position.set( x, 0.24, 0 );
		afuera.add( riel );
	}
	let cieloMat = new THREE.MeshBasicMaterial( { map: texCielo( false ), fog: false } );
	const cielo = new THREE.Mesh( new THREE.PlaneGeometry( 60, 18 ), cieloMat );
	cielo.rotation.y = Math.PI / 2;
	cielo.position.set( -14, 6, 0 );
	afuera.add( cielo );
	let ventanasTren = new THREE.MeshStandardMaterial( { color: 0x2a3440, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.2 } );
	const elTren = tren( ventanasTren );
	elTren.position.set( -7.7, 0, -30 );
	afuera.add( elTren );
	// Lo de afuera solo se dibuja a través de la ventana (máscara de stencil).
	const mascara = new THREE.Mesh(
		new THREE.PlaneGeometry( 2.42, 1.7 ),
		new THREE.MeshBasicMaterial( { colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp } )
	);
	mascara.rotation.y = Math.PI / 2;
	mascara.position.set( -4.16, 1.75, 0 );
	mascara.renderOrder = -10;
	escena.add( mascara );
	const copias = new Map();
	afuera.traverse( ( o ) => {
		if ( ! o.material ) return;
		if ( ! copias.has( o.material ) ) copias.set( o.material, o.material.clone() );
		o.material = copias.get( o.material );
		Object.assign( o.material, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp } );
		o.castShadow = false;
	} );
	afuera.traverse( ( o ) => ( o.renderOrder = 1 ) );
	cieloMat = cielo.material;
	elTren.traverse( ( o ) => {
		if ( o.material && o.material.emissive && o.material.emissive.getHex() === 0xffd9a0 ) ventanasTren = o.material;
	} );
	escena.add( afuera );

	/* barra */
	const barra = new THREE.Group();
	const frente = caja( 3.6, 1.0, 0.7, maderaOsc, 0.02 );
	frente.position.y = 0.5;
	barra.add( frente );
	for ( let x = -1.7; x <= 1.7; x += 0.2 ) {
		const listón = caja( 0.12, 0.9, 0.02, madera );
		listón.position.set( x, 0.5, 0.36 );
		barra.add( listón );
	}
	const cubierta = caja( 3.7, 0.06, 0.8, est( 0x2b2b2e, 0.2, 0.1 ), 0.02 );
	cubierta.position.y = 1.03;
	barra.add( cubierta );
	const zocalo = caja( 3.6, 0.05, 0.05, laton );
	zocalo.position.set( 0, 0.1, 0.37 );
	barra.add( zocalo );
	barra.position.set( 1.9, 0, -2.4 );
	escena.add( barra );
	const maq = maquinaEspresso();
	maq.position.set( 1.25, 1.06, -2.5 );
	escena.add( maq );
	const mol = molino();
	mol.position.set( 2.1, 1.06, -2.55 );
	escena.add( mol );
	const vit = vitrina();
	vit.position.set( 3.0, 1.06, -2.35 );
	escena.add( vit );
	const plantaBarra = planta( 0.7 );
	plantaBarra.scale.setScalar( 0.55 );
	plantaBarra.position.set( 0.35, 1.06, -2.5 );
	escena.add( plantaBarra );

	/* pizarra con la carta */
	const marco = caja( 2.7, 1.35, 0.06, maderaOsc, 0.02 );
	marco.position.set( 1.9, 2.25, -2.97 );
	escena.add( marco );
	const pizarra = new THREE.Mesh( new THREE.PlaneGeometry( 2.56, 1.6 ), new THREE.MeshStandardMaterial( { roughness: 0.95 } ) );
	pizarra.scale.y = 0.75;
	pizarra.position.set( 1.9, 2.25, -2.935 );
	escena.add( pizarra );

	/* repisas con frascos y bolsas */
	const colores = [ 0xc8962e, 0x8c5a3a, 0x3f6e57, 0xe9dcc4, 0x6b3b2a ];
	for ( const y of [ 1.6, 2.2 ] ) {
		const rep = caja( 1.9, 0.05, 0.3, madera );
		rep.position.set( -2.6, y, -2.85 );
		escena.add( rep );
		for ( let i = 0; i < 6; i++ ) {
			const bolsa = i % 2 === 0;
			const m = bolsa ? caja( 0.16, 0.26, 0.11, est( colores[ ( i + y * 10 ) % 5 | 0 ], 0.85 ), 0.02 ) : cilindro( 0.07, 0.07, 0.22, new THREE.MeshPhysicalMaterial( { color: 0xe8f0ea, roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.6 } ) );
			m.position.set( -3.35 + i * 0.3, y + ( bolsa ? 0.155 : 0.135 ), -2.85 );
			escena.add( m );
		}
	}

	/* reloj de estación */
	const elReloj = reloj();
	elReloj.position.set( -0.7, 2.5, -2.98 );
	escena.add( elReloj );

	/* lámparas */
	const metalVerde = est( VERDE, 0.35, 0.5 );
	const lamparas = [];
	for ( const x of [ 0.9, 1.9, 2.9 ] ) {
		const l = lampara( metalVerde.clone() );
		l.position.set( x, 2.45, -2.25 );
		escena.add( l );
		lamparas.push( l );
	}
	const luzBarra = new THREE.PointLight( 0xffc27a, 0, 7, 1.6 );
	luzBarra.position.set( 1.9, 2.25, -2.0 );
	escena.add( luzBarra );
	const luzSalon = new THREE.PointLight( 0xffcf8f, 0, 8, 1.6 );
	luzSalon.position.set( -1.2, 2.6, 1.0 );
	escena.add( luzSalon );
	const lampSalon = lampara( est( LATON, 0.3, 0.9 ) );
	lampSalon.position.set( -1.5, 2.6, 0.8 );
	lampSalon.scale.setScalar( 1.2 );
	escena.add( lampSalon );
	lamparas.push( lampSalon );

	/* salón */
	const m1 = mesa( madera, hierro );
	m1.position.set( -1.5, 0, 0.8 );
	escena.add( m1 );
	const m2 = mesa( madera, hierro );
	m2.position.set( 1.1, 0, 1.7 );
	escena.add( m2 );
	const matSilla = est( 0x2c2c2e, 0.5, 0.5 );
	for ( const [ x, z, r ] of [ [ -2.15, 0.8, Math.PI / 2 ], [ -0.85, 0.8, -Math.PI / 2 ], [ 1.1, 1.05, 0 ], [ 1.1, 2.35, Math.PI ] ] ) {
		const s = silla( matSilla );
		s.position.set( x, 0, z );
		s.rotation.y = r;
		escena.add( s );
	}
	const tazas = [];
	for ( const [ x, z ] of [ [ -1.65, 0.75 ], [ -1.3, 0.95 ], [ 1.15, 1.6 ] ] ) {
		const t = taza();
		t.position.set( x, 0.765, z );
		escena.add( t );
		tazas.push( t );
	}
	const croissant = new THREE.Mesh( new THREE.TorusGeometry( 0.06, 0.04, 10, 18, Math.PI * 1.25 ), est( 0xd4974b, 0.55 ) );
	croissant.rotation.x = -Math.PI / 2;
	croissant.position.set( 0.95, 0.8, 1.8 );
	escena.add( croissant );
	const plantaGrande = planta( 1.5 );
	plantaGrande.position.set( -3.4, 0, 2.4 );
	escena.add( plantaGrande );
	const plantaVentana = planta( 0.9 );
	plantaVentana.scale.setScalar( 0.7 );
	plantaVentana.position.set( -3.45, 0, -2.4 );
	escena.add( plantaVentana );

	/* vapor */
	const texV = texVapor();
	const vapor = [];
	for ( const t of tazas.concat( [ maq ] ) ) {
		for ( let i = 0; i < 6; i++ ) {
			const s = new THREE.Sprite( new THREE.SpriteMaterial( { map: texV, transparent: true, depthWrite: false, opacity: 0 } ) );
			s.userData = { base: t.position.clone().add( new THREE.Vector3( t === maq ? -0.22 : 0, t === maq ? 0.05 : 0.12, t === maq ? 0.3 : 0 ) ), fase: i / 6 };
			escena.add( s );
			vapor.push( s );
		}
	}

	/* luces generales */
	const hemi = new THREE.HemisphereLight( 0xfff4e0, 0x5a4030, 0.6 );
	escena.add( hemi );
	const sol = new THREE.DirectionalLight( 0xfff0d6, 2.2 );
	sol.position.set( -9, 7, 2 );
	sol.target.position.set( 0, 0, 0 );
	sol.castShadow = true;
	sol.shadow.mapSize.set( movil ? 1024 : 2048, movil ? 1024 : 2048 );
	sol.shadow.camera.left = -6;
	sol.shadow.camera.right = 6;
	sol.shadow.camera.top = 6;
	sol.shadow.camera.bottom = -6;
	sol.shadow.bias = -0.0005;
	sol.shadow.normalBias = 0.02;
	escena.add( sol, sol.target );
	const relleno = new THREE.DirectionalLight( 0xdde6ff, 0.5 );
	relleno.position.set( 6, 5, 8 );
	escena.add( relleno );

	/* día y noche */
	const cielos = { dia: texCielo( false ), noche: texCielo( true ) };
	let noche = esNoche( cfg );
	function aplicarHora() {
		cieloMat.map = noche ? cielos.noche : cielos.dia;
		cieloMat.needsUpdate = true;
		escena.background = new THREE.Color( noche ? 0x0d1020 : 0xe9e3d7 );
		hemi.intensity = noche ? 0.05 : 0.6;
		escena.environmentIntensity = noche ? 0.06 : 0.35;
		sol.intensity = noche ? 0.12 : 2.2;
		sol.color.set( noche ? 0x8aa0ff : 0xfff0d6 );
		relleno.intensity = noche ? 0.04 : 0.5;
		luzBarra.intensity = noche ? 16 : 2.5;
		luzSalon.intensity = noche ? 12 : 1.5;
		lamparas.forEach( ( l ) => ( l.userData.foco.material.emissiveIntensity = noche ? 4 : 1.2 ) );
		ventanasTren.emissiveIntensity = noche ? 1.4 : 0;
		renderer.toneMappingExposure = noche ? 1.25 : 1.05;
		raiz.classList.toggle( 'es-noche', noche );
		const b = raiz.querySelector( '.pragui-escena__hora' );
		if ( b ) {
			b.textContent = noche ? 'Ver de día' : 'Ver de noche';
			b.setAttribute( 'aria-pressed', String( noche ) );
		}
	}
	aplicarHora();
	raiz.querySelector( '.pragui-escena__hora' )?.addEventListener( 'click', () => {
		noche = ! noche;
		aplicarHora();
		pedirCuadro();
	} );

	/* controles */
	const controles = new OrbitControls( camara, renderer.domElement );
	controles.target.copy( MIRA_INICIO );
	controles.enableDamping = true;
	controles.dampingFactor = 0.08;
	controles.enablePan = false;
	controles.minDistance = 4;
	controles.maxDistance = 17;
	controles.minPolarAngle = 0.55;
	controles.maxPolarAngle = 1.38;
	controles.minAzimuthAngle = -0.25;
	controles.maxAzimuthAngle = 1.35;
	controles.enableZoom = ! movil;
	controles.addEventListener( 'start', () => cancelarVuelo() );
	controles.addEventListener( 'change', () => pedirCuadro() );

	/* pizarra (cuando cargan las tipografías) */
	const lineas = Array.isArray( cfg.pizarra ) && cfg.pizarra.length ? cfg.pizarra : [ [ 'Espresso', '$2.200' ], [ 'Capuchino', '$3.300' ], [ 'Latte', '$3.500' ], [ 'Croissant', '$2.400' ] ];
	const pintarPizarra = () => {
		pizarra.material.map = texPizarra( lineas, cfg.tituloPizarra || 'Hoy en la barra' );
		pizarra.material.needsUpdate = true;
		letrero.material.map = texLetrero( cfg.nombre || 'Café Andén' );
		letrero.material.needsUpdate = true;
		pedirCuadro();
	};
	pintarPizarra();
	( document.fonts?.ready || Promise.resolve() ).then( pintarPizarra );

	/* puntos interactivos */
	const capaPuntos = raiz.querySelector( '.pragui-escena__puntos' );
	const panel = raiz.querySelector( '.pragui-escena__panel' );
	const puntos = ( cfg.puntos || [] ).filter( ( p ) => PUNTOS_ESCENA[ p.lugar ] ).map( ( p, i ) => {
		const b = document.createElement( 'button' );
		b.type = 'button';
		b.className = 'pragui-escena__punto';
		b.innerHTML = '<span class="pragui-escena__pulso" aria-hidden="true"></span><span class="pragui-escena__etiqueta"></span>';
		b.querySelector( '.pragui-escena__etiqueta' ).textContent = p.etiqueta;
		b.setAttribute( 'aria-label', p.etiqueta );
		b.style.animationDelay = `${ 1.2 + i * 0.15 }s`;
		b.addEventListener( 'click', () => enfocar( p ) );
		capaPuntos.appendChild( b );
		return { def: p, el: b, pos: new THREE.Vector3( ...PUNTOS_ESCENA[ p.lugar ].pos ) };
	} );

	let vuelo = null;
	function volarA( cam, mira, dur = 1.1 ) {
		vuelo = { t: 0, dur: reducir ? 0.001 : dur, c0: camara.position.clone(), m0: controles.target.clone(), c1: cam.clone(), m1: mira.clone() };
		pedirCuadro();
	}
	function cancelarVuelo() {
		vuelo = null;
	}
	function enfocar( p ) {
		const lugar = PUNTOS_ESCENA[ p.lugar ];
		volarA( new THREE.Vector3( ...lugar.cam ), new THREE.Vector3( ...lugar.mira ) );
		panel.querySelector( 'h3' ).textContent = p.titulo || p.etiqueta;
		panel.querySelector( 'p' ).textContent = p.texto || '';
		const a = panel.querySelector( 'a' );
		if ( p.enlace ) {
			a.href = p.enlace;
			a.textContent = p.boton || 'Ver más';
			a.hidden = false;
		} else {
			a.hidden = true;
		}
		raiz.classList.add( 'con-panel' );
		panel.hidden = false;
		ajustar();
		panel.querySelector( 'h3' ).focus( { preventScroll: true } );
	}
	function cerrarPanel() {
		raiz.classList.remove( 'con-panel' );
		panel.hidden = true;
		ajustar();
		volarA( CAM_INICIO, MIRA_INICIO );
	}
	panel.querySelector( '.pragui-escena__cerrar' ).addEventListener( 'click', cerrarPanel );
	raiz.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'Escape' && ! panel.hidden ) cerrarPanel();
	} );

	/* tamaño */
	function ajustar() {
		const w = lienzoEl.clientWidth;
		const h = lienzoEl.clientHeight;
		renderer.setSize( w, h, false );
		camara.aspect = w / h;
		// En pantallas angostas la cámara se aleja para que quepa el local.
		camara.fov = w / h < 0.9 ? 54 : w / h < 1.3 ? 40 : 32;
		if ( w / h > 1.3 ) {
			// Sin panel, el local va a la derecha (el texto está a la izquierda); con panel, a la izquierda.
			const lado = raiz.classList.contains( 'con-panel' ) ? 0.2 : -0.17;
			camara.setViewOffset( w, h, w * lado, h * 0.02, w, h );
		} else {
			camara.clearViewOffset();
		}
		camara.updateProjectionMatrix();
		pedirCuadro();
	}
	new ResizeObserver( ajustar ).observe( lienzoEl );

	/* animación */
	const reloj3 = new THREE.Clock();
	let visible = true;
	let ultimoTren = -8;
	let intro = reducir ? null : { t: 0 };
	new IntersectionObserver( ( [ e ] ) => {
		visible = e.isIntersecting;
	} ).observe( raiz );

	const v = new THREE.Vector3();
	renderer.setAnimationLoop( () => {
		if ( ! visible || document.hidden ) return;
		const dt = Math.min( reloj3.getDelta(), 0.05 );
		const t = reloj3.elapsedTime;

		if ( intro ) {
			// Por tiempo real: en equipos lentos la entrada igual dura 2,4 s y no deja la escena moviéndose.
			intro.t = t / 2.4;
			const k = suave( Math.min( intro.t, 1 ) );
			camara.position.copy( CAM_INICIO.clone().multiplyScalar( 1.6 - 0.6 * k ) );
			if ( intro.t >= 1 ) intro = null;
		}
		if ( vuelo ) {
			vuelo.inicio = vuelo.inicio ?? t;
			vuelo.t = ( t - vuelo.inicio ) / vuelo.dur;
			const k = suave( Math.min( vuelo.t, 1 ) );
			camara.position.lerpVectors( vuelo.c0, vuelo.c1, k );
			controles.target.lerpVectors( vuelo.m0, vuelo.m1, k );
			if ( vuelo.t >= 1 ) vuelo = null;
		}
		controles.update();

		if ( ! reducir ) {
			// Tren: pasa cada 16 segundos.
			const fase = t - ultimoTren;
			if ( fase > 16 ) ultimoTren = t;
			elTren.position.z = -30 + Math.min( fase / 5, 1.5 ) * 40;
			// Vapor.
			for ( const s of vapor ) {
				const f = ( t * 0.35 + s.userData.fase ) % 1;
				s.position.copy( s.userData.base );
				s.position.y += f * 0.55;
				s.position.x += Math.sin( t * 1.3 + s.userData.fase * 6 ) * 0.04 * f;
				s.scale.setScalar( 0.1 + f * 0.3 );
				s.material.opacity = Math.sin( f * Math.PI ) * ( noche ? 0.5 : 0.7 );
			}
		}
		// Reloj con la hora real.
		const ahora = new Date();
		const seg = ahora.getSeconds() + ahora.getMilliseconds() / 1000;
		const min = ahora.getMinutes() + seg / 60;
		elReloj.userData.seg.rotation.z = -( seg / 60 ) * Math.PI * 2;
		elReloj.userData.min.rotation.z = -( min / 60 ) * Math.PI * 2;
		elReloj.userData.hora.rotation.z = -( ( ( ahora.getHours() % 12 ) + min / 60 ) / 12 ) * Math.PI * 2;

		renderer.render( escena, camara );

		// Posición de los puntos en pantalla.
		const w = lienzoEl.clientWidth;
		const h = lienzoEl.clientHeight;
		for ( const p of puntos ) {
			v.copy( p.pos ).project( camara );
			const detras = v.z > 1;
			// Píxeles enteros y solo si cambió: así la etiqueta no tiembla bajo el mouse.
			const x = Math.round( ( ( v.x + 1 ) / 2 ) * w );
			const y = Math.round( ( ( 1 - v.y ) / 2 ) * h );
			if ( p.x !== x || p.y !== y ) {
				p.x = x;
				p.y = y;
				// Con left/top (no transform): así el efecto de crecer al presionar no desplaza la marca.
				p.el.style.left = `${ x }px`;
				p.el.style.top = `${ y }px`;
			}
			p.el.classList.toggle( 'oculto', detras || raiz.classList.contains( 'con-panel' ) );
		}
	} );

	raiz.classList.add( 'lista' );
}

function esNoche( cfg ) {
	if ( cfg.modo === 'dia' ) return false;
	if ( cfg.modo === 'noche' ) return true;
	const h = new Date().getHours() + new Date().getMinutes() / 60;
	return h < 7.5 || h >= 19.5;
}

document.querySelectorAll( '.pragui-escena' ).forEach( ( el ) => {
	try {
		montar( el );
	} catch ( e ) {
		el.classList.add( 'sin-webgl' );
		console.error( e ); // eslint-disable-line no-console
	}
} );
