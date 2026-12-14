/* Muebles y objetos del local, modelados por código. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lienzo } from './texturas.js';

export const est = ( color, rough = 0.7, metal = 0 ) => new THREE.MeshStandardMaterial( { color, roughness: rough, metalness: metal } );

export function caja( w, h, d, mat, r = 0 ) {
	const g = r > 0 ? new RoundedBoxGeometry( w, h, d, 3, r ) : new THREE.BoxGeometry( w, h, d );
	const m = new THREE.Mesh( g, mat );
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}

export function cilindro( rt, rb, h, mat, seg = 24 ) {
	const m = new THREE.Mesh( new THREE.CylinderGeometry( rt, rb, h, seg ), mat );
	m.castShadow = true;
	m.receiveShadow = true;
	return m;
}

const grupo = ( ...hijos ) => {
	const g = new THREE.Group();
	hijos.forEach( ( h ) => g.add( h ) );
	return g;
};
const en = ( obj, x, y, z ) => {
	obj.position.set( x, y, z );
	return obj;
};

/* ---------- vajilla ---------- */
export function taza( conPlato = true ) {
	const g = new THREE.Group();
	const loza = est( 0xf4efe6, 0.35 );
	g.add( en( cilindro( 0.075, 0.06, 0.1, loza ), 0, 0.05, 0 ) );
	const cafe = new THREE.Mesh( new THREE.CircleGeometry( 0.068, 24 ), est( 0x6b4226, 0.3 ) );
	cafe.rotation.x = -Math.PI / 2;
	g.add( en( cafe, 0, 0.095, 0 ) );
	const asa = new THREE.Mesh( new THREE.TorusGeometry( 0.035, 0.01, 8, 16, Math.PI * 1.2 ), loza );
	asa.rotation.z = -Math.PI * 0.6;
	g.add( en( asa, 0.085, 0.05, 0 ) );
	if ( conPlato ) g.add( cilindro( 0.12, 0.1, 0.012, loza ) );
	return g;
}

/* ---------- sillas ---------- */
export function silla( estilo, color ) {
	const mat = est( color, estilo === 'madera' ? 0.6 : 0.45, estilo === 'madera' ? 0 : 0.5 );
	const g = new THREE.Group();
	if ( estilo === 'alta' ) {
		// Taburete alto
		g.add( en( cilindro( 0.19, 0.19, 0.05, mat ), 0, 0.75, 0 ) );
		for ( const [ x, z ] of [ [ 0.12, 0.12 ], [ -0.12, 0.12 ], [ 0.12, -0.12 ], [ -0.12, -0.12 ] ] ) {
			const p = en( cilindro( 0.015, 0.02, 0.75, mat, 8 ), x * 1.1, 0.375, z * 1.1 );
			g.add( p );
		}
		const aro = new THREE.Mesh( new THREE.TorusGeometry( 0.16, 0.012, 8, 24 ), mat );
		aro.rotation.x = Math.PI / 2;
		g.add( en( aro, 0, 0.3, 0 ) );
		return g;
	}
	if ( estilo === 'madera' ) {
		g.add( en( caja( 0.42, 0.04, 0.42, mat, 0.01 ), 0, 0.46, 0 ) );
		for ( const [ x, z ] of [ [ 0.18, 0.18 ], [ -0.18, 0.18 ], [ 0.18, -0.18 ], [ -0.18, -0.18 ] ] ) g.add( en( caja( 0.035, 0.46, 0.035, mat ), x, 0.23, z ) );
		g.add( en( caja( 0.42, 0.26, 0.03, mat, 0.01 ), 0, 0.78, -0.2 ) );
		for ( const x of [ -0.18, 0.18 ] ) g.add( en( caja( 0.035, 0.34, 0.035, mat ), x, 0.63, -0.2 ) );
		return g;
	}
	// bistró (metal curvo)
	g.add( en( cilindro( 0.21, 0.21, 0.04, mat ), 0, 0.46, 0 ) );
	for ( const [ x, z ] of [ [ 0.13, 0.13 ], [ -0.13, 0.13 ], [ 0.13, -0.13 ], [ -0.13, -0.13 ] ] ) g.add( en( cilindro( 0.015, 0.018, 0.46, mat, 8 ), x, 0.23, z ) );
	const resp = new THREE.Mesh( new THREE.TorusGeometry( 0.19, 0.018, 8, 24, Math.PI ), mat );
	resp.castShadow = true;
	g.add( en( resp, 0, 0.72, -0.16 ) );
	for ( const x of [ -0.17, 0.17 ] ) g.add( en( cilindro( 0.015, 0.015, 0.28, mat, 8 ), x, 0.6, -0.17 ) );
	return g;
}

/* ---------- mesas (devuelven la mesa con sus sillas y tazas) ---------- */
export function mesaCompleta( estilo, colorMesa, colorSillas, conTazas ) {
	const g = new THREE.Group();
	const madera = est( colorMesa, 0.55 );
	const hierro = est( 0x1f1f22, 0.45, 0.7 );
	let alto = 0.76;
	const sillas = [];
	if ( estilo === 'madera' ) {
		g.add( en( caja( 0.8, 0.05, 0.8, madera, 0.01 ), 0, 0.74, 0 ) );
		for ( const [ x, z ] of [ [ 0.35, 0.35 ], [ -0.35, 0.35 ], [ 0.35, -0.35 ], [ -0.35, -0.35 ] ] ) g.add( en( caja( 0.05, 0.72, 0.05, madera ), x, 0.36, z ) );
		sillas.push( [ 0, 0.62, Math.PI ], [ 0, -0.62, 0 ] );
	} else if ( estilo === 'alta' ) {
		alto = 1.06;
		g.add( en( cilindro( 0.36, 0.36, 0.04, madera, 40 ), 0, 1.04, 0 ) );
		g.add( en( cilindro( 0.04, 0.05, 1.02, hierro, 12 ), 0, 0.51, 0 ) );
		g.add( en( cilindro( 0.24, 0.26, 0.03, hierro, 24 ), 0, 0.015, 0 ) );
		sillas.push( [ 0.55, 0, -Math.PI / 2 ], [ -0.55, 0, Math.PI / 2 ] );
	} else if ( estilo === 'larga' ) {
		g.add( en( caja( 1.9, 0.06, 0.8, madera, 0.01 ), 0, 0.74, 0 ) );
		for ( const x of [ -0.8, 0.8 ] ) g.add( en( caja( 0.06, 0.72, 0.7, madera ), x, 0.36, 0 ) );
		sillas.push( [ -0.5, 0.62, Math.PI ], [ 0.5, 0.62, Math.PI ], [ -0.5, -0.62, 0 ], [ 0.5, -0.62, 0 ] );
	} else {
		g.add( en( cilindro( 0.42, 0.42, 0.04, madera, 40 ), 0, 0.74, 0 ) );
		g.add( en( cilindro( 0.04, 0.05, 0.72, hierro, 12 ), 0, 0.37, 0 ) );
		g.add( en( cilindro( 0.22, 0.25, 0.03, hierro, 24 ), 0, 0.015, 0 ) );
		sillas.push( [ -0.65, 0, Math.PI / 2 ], [ 0.65, 0, -Math.PI / 2 ] );
	}
	const estiloSilla = estilo === 'alta' ? 'alta' : estilo === 'bistro' ? 'bistro' : 'madera';
	for ( const [ x, z, r ] of sillas ) {
		const s = silla( estiloSilla, colorSillas );
		s.position.set( x, 0, z );
		s.rotation.y = r;
		g.add( s );
	}
	const tazas = [];
	if ( conTazas ) {
		const n = estilo === 'larga' ? 3 : 2;
		for ( let i = 0; i < n; i++ ) {
			const t = taza();
			t.position.set( ( i - ( n - 1 ) / 2 ) * 0.32, alto + 0.025, ( i % 2 ? 0.12 : -0.1 ) );
			g.add( t );
			tazas.push( t );
		}
	}
	g.userData = { alto, tazas };
	return g;
}

/* ---------- plantas y luces ---------- */
export function planta( alto = 1.3 ) {
	const g = new THREE.Group();
	g.add( en( cilindro( 0.2, 0.15, 0.36, est( 0xb5643c, 0.8 ) ), 0, 0.18, 0 ) );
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

export function lampara( color, metal = 0.5 ) {
	const g = new THREE.Group();
	g.add( en( cilindro( 0.006, 0.006, 1.2, est( 0x111111 ), 6 ), 0, 0.6, 0 ) );
	const pantalla = new THREE.Mesh( new THREE.ConeGeometry( 0.22, 0.2, 32, 1, true ), est( color, 0.35, metal ) );
	pantalla.material.side = THREE.DoubleSide;
	pantalla.castShadow = true;
	g.add( pantalla );
	const foco = new THREE.Mesh( new THREE.SphereGeometry( 0.06, 16, 12 ), new THREE.MeshStandardMaterial( { color: 0xfff1cc, emissive: 0xffc875, emissiveIntensity: 2 } ) );
	g.add( en( foco, 0, -0.08, 0 ) );
	g.userData.foco = foco;
	return g;
}

/* ---------- barra ---------- */
export function maquinaEspresso( color ) {
	const g = new THREE.Group();
	const cromo = est( 0xd8dadc, 0.18, 1 );
	g.add( en( caja( 0.9, 0.42, 0.5, est( color, 0.35, 0.2 ), 0.05 ), 0, 0.21, 0 ) );
	g.add( en( caja( 0.92, 0.04, 0.52, cromo, 0.015 ), 0, 0.44, 0 ) );
	g.add( en( caja( 0.8, 0.12, 0.02, cromo, 0.01 ), 0, 0.32, 0.255 ) );
	for ( const x of [ -0.22, 0.22 ] ) {
		g.add( en( cilindro( 0.05, 0.05, 0.08, cromo, 16 ), x, 0.15, 0.26 ) );
		const porta = en( caja( 0.04, 0.03, 0.18, est( 0x1a1a1a, 0.5 ), 0.01 ), x + 0.05, 0.11, 0.36 );
		porta.rotation.y = 0.4;
		g.add( porta );
		const t = taza( false );
		t.scale.setScalar( 0.8 );
		g.add( en( t, x, 0, 0.3 ) );
	}
	return g;
}

export function molino() {
	const g = new THREE.Group();
	g.add( en( caja( 0.18, 0.32, 0.22, est( 0x1d1d1f, 0.45, 0.3 ), 0.03 ), 0, 0.16, 0 ) );
	g.add( en( cilindro( 0.1, 0.05, 0.22, new THREE.MeshPhysicalMaterial( { color: 0xffffff, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.55 } ) ), 0, 0.43, 0 ) );
	g.add( en( cilindro( 0.085, 0.05, 0.14, est( 0x3b2314, 0.8 ) ), 0, 0.39, 0 ) );
	return g;
}

/* ---------- productos de la vitrina ---------- */
const COLORES_PRODUCTO = { croissant: 0xd4974b, muffin: 0x6b3f25, torta: 0xf3d7c8, galleta: 0xc98f52, dona: 0xe58fb0, empanada: 0xd9a356, pan: 0xb77a3e };
export const PRODUCTOS_VITRINA = Object.keys( COLORES_PRODUCTO );

export function producto( tipo ) {
	const g = new THREE.Group();
	const c = COLORES_PRODUCTO[ tipo ] ?? COLORES_PRODUCTO.croissant;
	const m = est( c, 0.55 );
	if ( tipo === 'muffin' ) {
		g.add( en( cilindro( 0.05, 0.04, 0.06, est( 0xf1ece2, 0.8 ), 16 ), 0, 0.03, 0 ) );
		const tapa = new THREE.Mesh( new THREE.SphereGeometry( 0.058, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2 ), m );
		g.add( en( tapa, 0, 0.06, 0 ) );
	} else if ( tipo === 'torta' ) {
		const t = new THREE.Mesh( new THREE.CylinderGeometry( 0.13, 0.13, 0.09, 24, 1, false, 0, Math.PI / 3 ), m );
		g.add( en( t, -0.05, 0.045, -0.05 ) );
		const capa = new THREE.Mesh( new THREE.CylinderGeometry( 0.131, 0.131, 0.015, 24, 1, false, 0, Math.PI / 3 ), est( 0xb5304a, 0.5 ) );
		g.add( en( capa, -0.05, 0.05, -0.05 ) );
	} else if ( tipo === 'galleta' ) {
		for ( let i = 0; i < 3; i++ ) g.add( en( cilindro( 0.05, 0.05, 0.015, m, 18 ), ( i - 1 ) * 0.03, 0.008 + i * 0.016, 0 ) );
	} else if ( tipo === 'dona' ) {
		const d = new THREE.Mesh( new THREE.TorusGeometry( 0.045, 0.025, 10, 20 ), est( 0xd9a356, 0.6 ) );
		d.rotation.x = -Math.PI / 2;
		g.add( en( d, 0, 0.025, 0 ) );
		const glaseado = new THREE.Mesh( new THREE.TorusGeometry( 0.045, 0.024, 10, 20, Math.PI * 2 ), m );
		glaseado.rotation.x = -Math.PI / 2;
		glaseado.scale.z = 0.6;
		g.add( en( glaseado, 0, 0.035, 0 ) );
	} else if ( tipo === 'empanada' ) {
		const e = new THREE.Mesh( new THREE.CylinderGeometry( 0.07, 0.07, 0.035, 20, 1, false, 0, Math.PI ), m );
		e.rotation.x = Math.PI / 2;
		g.add( en( e, 0, 0.035, 0 ) );
	} else if ( tipo === 'pan' ) {
		const p = new THREE.Mesh( new THREE.SphereGeometry( 0.06, 16, 12 ), m );
		p.scale.set( 1.4, 0.7, 0.9 );
		g.add( en( p, 0, 0.04, 0 ) );
	} else {
		const cr = new THREE.Mesh( new THREE.TorusGeometry( 0.045, 0.03, 10, 18, Math.PI * 1.25 ), m );
		cr.rotation.x = -Math.PI / 2;
		g.add( en( cr, 0, 0.03, 0 ) );
	}
	g.traverse( ( o ) => ( o.castShadow = true ) );
	return g;
}

/** Vitrina de mostrador (sobre la barra) o de piso (mueble propio). */
export function vitrina( productos, dePiso, colorMueble ) {
	const g = new THREE.Group();
	const madera = est( colorMueble, 0.6 );
	const altoBase = dePiso ? 0.9 : 0;
	if ( dePiso ) g.add( en( caja( 1.0, 0.9, 0.55, madera, 0.02 ), 0, 0.45, 0 ) );
	g.add( en( caja( 0.95, 0.05, 0.5, madera, 0.01 ), 0, altoBase + 0.025, 0 ) );
	const vidrio = new THREE.Mesh(
		new RoundedBoxGeometry( 0.95, 0.42, 0.5, 2, 0.02 ),
		new THREE.MeshPhysicalMaterial( { color: 0xffffff, roughness: 0.05, transmission: 0.9, thickness: 0.02, transparent: true, opacity: 0.22 } )
	);
	g.add( en( vidrio, 0, altoBase + 0.26, 0 ) );
	g.add( en( caja( 0.9, 0.01, 0.45, est( 0xf4efe6, 0.4 ) ), 0, altoBase + 0.24, 0 ) );
	const lista = productos && productos.length ? productos : [ 'croissant' ];
	for ( let i = 0; i < 8; i++ ) {
		const p = producto( lista[ i % lista.length ] );
		const fila = i < 4 ? 0 : 1;
		p.position.set( -0.33 + ( i % 4 ) * 0.22, altoBase + 0.055 + fila * 0.19, fila ? -0.08 : 0.08 );
		p.rotation.y = i * 0.9;
		g.add( p );
	}
	g.userData.alto = altoBase + 0.5;
	return g;
}

/* ---------- reloj de pared ---------- */
export function reloj() {
	const g = new THREE.Group();
	g.add( new THREE.Mesh( new THREE.TorusGeometry( 0.34, 0.035, 12, 48 ), est( 0x1d1d1f, 0.4, 0.6 ) ) );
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
	g.add( en( esfera, 0, 0, 0.005 ) );
	const mano = ( largo, grosor, color ) => {
		const piv = new THREE.Group();
		piv.add( en( new THREE.Mesh( new THREE.BoxGeometry( grosor, largo, 0.01 ), est( color, 0.5 ) ), 0, largo / 2 - 0.03, 0 ) );
		piv.position.z = 0.02;
		g.add( piv );
		return piv;
	};
	g.userData.hora = mano( 0.18, 0.025, 0x1d1d1f );
	g.userData.min = mano( 0.27, 0.016, 0x1d1d1f );
	g.userData.seg = mano( 0.29, 0.006, 0xb23a2a );
	return g;
}

/* ---------- puertas (se dibujan mirando a +z, en el hueco de la pared) ---------- */
export function puerta( estilo, color, ancho, alto ) {
	const g = new THREE.Group();
	const marco = est( color, 0.45, 0.3 );
	const t = 0.18;
	g.add( en( caja( 0.08, alto, t, marco ), -ancho / 2, alto / 2, 0 ) );
	g.add( en( caja( 0.08, alto, t, marco ), ancho / 2, alto / 2, 0 ) );
	g.add( en( caja( ancho + 0.08, 0.08, t, marco ), 0, alto, 0 ) );
	const hojas = estilo === 'doble' ? 2 : 1;
	const anchoHoja = ( ancho - 0.08 ) / hojas;
	for ( let k = 0; k < hojas; k++ ) {
		const cx = -ancho / 2 + 0.04 + anchoHoja * ( k + 0.5 );
		if ( estilo === 'madera' ) {
			const hoja = en( caja( anchoHoja - 0.02, alto - 0.06, 0.05, est( color, 0.55 ) ), cx, ( alto - 0.06 ) / 2, 0 );
			g.add( hoja );
			for ( const y of [ 0.45, 1.15 ] ) g.add( en( caja( anchoHoja - 0.24, 0.5, 0.02, est( color, 0.5 ) ), cx, y, 0.035 ) );
			// ventanita superior (vidrio oscuro)
			const v = new THREE.Mesh( new THREE.PlaneGeometry( anchoHoja - 0.3, 0.45 ), est( 0x2a3440, 0.15, 0.3 ) );
			g.add( en( v, cx, alto - 0.45, 0.03 ) );
			g.add( en( cilindro( 0.03, 0.03, 0.05, est( 0xc8962e, 0.3, 1 ), 12 ), cx + anchoHoja / 2 - 0.12, 1.05, 0.06 ) );
		} else {
			// vidrio con marco de aluminio
			for ( const [ w, h, x, y ] of [ [ anchoHoja, 0.07, cx, 0.035 ], [ anchoHoja, 0.07, cx, alto - 0.035 ], [ 0.06, alto, cx - anchoHoja / 2 + 0.03, alto / 2 ], [ 0.06, alto, cx + anchoHoja / 2 - 0.03, alto / 2 ] ] ) g.add( en( caja( w, h, 0.06, marco ), x, y, 0 ) );
			g.add( en( caja( 0.03, 0.6, 0.03, est( 0xd8dadc, 0.2, 1 ) ), cx + ( k === 0 && hojas === 2 ? anchoHoja / 2 - 0.12 : -anchoHoja / 2 + 0.12 ), 1.05, 0.07 ) );
		}
	}
	return g;
}

/* ---------- tren (pasa por la ventana) ---------- */
export function tren( matVentanas, colorFranja ) {
	const g = new THREE.Group();
	g.add( en( caja( 0.95, 1.25, 11, est( 0xd9d4c7, 0.5, 0.2 ), 0.12 ), 0, 0.95, 0 ) );
	g.add( en( caja( 0.97, 0.18, 11.02, est( colorFranja, 0.4 ) ), 0, 0.55, 0 ) );
	for ( let z = -5; z <= 5; z += 1.1 ) {
		const v = new THREE.Mesh( new THREE.PlaneGeometry( 0.7, 0.42 ), matVentanas );
		v.rotation.y = Math.PI / 2;
		g.add( en( v, 0.481, 1.12, z ) );
	}
	return g;
}

export { grupo, en };
