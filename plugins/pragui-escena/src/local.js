/* Arma el local a partir de su configuración: paredes con huecos, barra, vitrina, mesas y decoración. */
import * as THREE from 'three';
import { est, caja, cilindro, en, taza, mesaCompleta, planta, lampara, maquinaEspresso, molino, vitrina, reloj, puerta, tren, PRODUCTOS_VITRINA } from './piezas.js';
import { texPiso, texPared, texAzulejos, texMadera, texPizarra, texLetrero, texCielo, texCalle, texVapor, cargarFoto, tono } from './texturas.js';

export const LOCAL_DEFECTO = {
	tamano: 'mediano',
	pared: { estilo: 'liso', color: '#f1e9db', foto: '' },
	zocalo: { estilo: 'azulejo', color: '#1f4d3a' },
	piso: { estilo: 'madera', color1: '#b98a5a', color2: '#2b2b2b', foto: '' },
	aberturas: [ { tipo: 'ventana', pared: 'izquierda', pos: 0.5, ancho: 2.4 } ],
	puerta: { estilo: 'vidrio', color: '#1d1d1f' },
	vista: { foto: '', tren: true },
	barra: { pared: 'fondo', lado: 'final', largo: 3.6, color: '#4a3020', listones: '#8a5a36' },
	maquina: { color: '#1f4d3a' },
	vitrina: { ubicacion: 'barra-final', productos: [ 'croissant', 'croissant', 'muffin', 'torta' ] },
	mesas: { estilo: 'bistro', cantidad: 2, color: '#8a5a36', sillas: '#2c2c2e' },
	lamparas: { color: '#1f4d3a' },
	letrero: { mostrar: true, pared: 'izquierda', pos: 0.5, fondo: '#1f4d3a', texto: '#f3ecd9', logo: '' },
	pizarra: { mostrar: true },
	reloj: { mostrar: true, pared: 'fondo', pos: 0.41 },
	repisas: { mostrar: true, pared: 'fondo', pos: 0.17 },
	afiches: [],
	plantas: 3,
	alfombra: { mostrar: true, color: '#b7573a' },
};

const TAMANOS = { pequeno: [ 6, 5 ], mediano: [ 8, 6 ], grande: [ 10, 7 ] };
const ALTO = 3.4;

/** Mezcla la configuración guardada con los valores por defecto (un nivel de profundidad). */
export function completarLocal( l = {} ) {
	const r = {};
	for ( const k of Object.keys( LOCAL_DEFECTO ) ) {
		const d = LOCAL_DEFECTO[ k ];
		const v = l[ k ];
		if ( Array.isArray( d ) ) r[ k ] = Array.isArray( v ) ? v : d;
		else if ( d && typeof d === 'object' ) r[ k ] = Object.assign( {}, d, v || {} );
		else r[ k ] = v ?? d;
	}
	return r;
}

export function construirLocal( escena, L, opciones ) {
	const [ W, D ] = TAMANOS[ L.tamano ] || TAMANOS.mediano;
	const anim = { lamparas: [], luces: [], vapor: [], exterior: [], ventanasTren: null, tren: null, reloj: null };
	const lugares = {};
	const ocupado = []; // círculos en el piso {x, z, r}

	/* ----- referencia de paredes: u avanza a lo largo de la pared, s se aleja de ella ----- */
	const PAREDES = {
		fondo: { largo: W, punto: ( u, y, s = 0 ) => new THREE.Vector3( -W / 2 + u, y, -D / 2 + s ), rot: 0, normal: new THREE.Vector3( 0, 0, 1 ) },
		izquierda: { largo: D, punto: ( u, y, s = 0 ) => new THREE.Vector3( -W / 2 + s, y, -D / 2 + u ), rot: Math.PI / 2, normal: new THREE.Vector3( 1, 0, 0 ) },
	};
	const enPared = ( obj, pared, u, y, s = 0.02 ) => {
		const P = PAREDES[ pared ] || PAREDES.fondo;
		obj.position.copy( P.punto( u, y, s ) );
		obj.rotation.y = P.rot;
		escena.add( obj );
		return obj;
	};
	const uDe = ( pared, pos ) => THREE.MathUtils.clamp( pos, 0, 1 ) * ( PAREDES[ pared ] || PAREDES.fondo ).largo;

	/* ----- base y piso ----- */
	escena.add( en( caja( W + 0.4, 0.3, D + 0.4, est( 0x2a211b, 0.8 ) ), 0, -0.15, 0 ) );
	const matPiso = new THREE.MeshStandardMaterial( { map: texPiso( L.piso, W, D ), roughness: 0.6 } );
	const piso = new THREE.Mesh( new THREE.PlaneGeometry( W, D ), matPiso );
	piso.rotation.x = -Math.PI / 2;
	piso.position.y = 0.002;
	piso.receiveShadow = true;
	escena.add( piso );
	if ( L.piso.estilo === 'foto' && L.piso.foto ) {
		cargarFoto( L.piso.foto, ( t ) => {
			t.wrapS = t.wrapT = THREE.RepeatWrapping;
			t.repeat.set( W / 1.6, D / 1.6 );
			matPiso.map = t;
			matPiso.needsUpdate = true;
		} );
	}

	/* ----- huecos (ventanas y puertas) ----- */
	const huecos = { fondo: [], izquierda: [] };
	for ( const a of L.aberturas || [] ) {
		const P = PAREDES[ a.pared ];
		if ( ! P ) continue;
		const ancho = Math.min( a.ancho || ( a.tipo === 'puerta' ? ( L.puerta.estilo === 'doble' ? 1.7 : 1.1 ) : 2.4 ), P.largo - 0.8 );
		const uc = THREE.MathUtils.clamp( uDe( a.pared, a.pos ), ancho / 2 + 0.35, P.largo - ancho / 2 - 0.35 );
		const h = a.tipo === 'puerta' ? { tipo: 'puerta', u0: uc - ancho / 2, u1: uc + ancho / 2, y0: 0, y1: 2.3, uc, ancho } : { tipo: 'ventana', u0: uc - ancho / 2, u1: uc + ancho / 2, y0: 0.9, y1: 2.6, uc, ancho };
		huecos[ a.pared ].push( h );
	}

	/* ----- paredes ----- */
	const colorPared = new THREE.Color( L.pared.color );
	const texBasePared = texPared( L.pared );
	const matsPared = [];
	const matPared = ( u0, y0, w, h ) => {
		const m = new THREE.MeshStandardMaterial( { color: texBasePared ? 0xffffff : colorPared, roughness: 0.9 } );
		if ( texBasePared ) {
			const t = texBasePared.clone();
			t.needsUpdate = true;
			t.wrapS = t.wrapT = THREE.RepeatWrapping;
			t.repeat.set( w / 2, h / 1 );
			t.offset.set( u0 / 2, y0 / 1 );
			m.map = t;
		}
		m.userData.trozo = [ u0, y0, w, h ];
		matsPared.push( m );
		return m;
	};
	if ( L.pared.estilo === 'foto' && L.pared.foto ) {
		cargarFoto( L.pared.foto, ( t, aspecto ) => {
			for ( const m of matsPared ) {
				const [ u0, y0, w, h ] = m.userData.trozo;
				const tt = t.clone();
				tt.needsUpdate = true;
				tt.wrapS = tt.wrapT = THREE.RepeatWrapping;
				const anchoFoto = 1.6 * aspecto;
				tt.repeat.set( w / anchoFoto, h / 1.6 );
				tt.offset.set( u0 / anchoFoto, y0 / 1.6 );
				m.map = tt;
				m.color.set( 0xffffff );
				m.needsUpdate = true;
			}
		} );
	}

	const texZocalo = L.zocalo.estilo === 'azulejo' ? texAzulejos( L.zocalo.color ) : L.zocalo.estilo === 'madera' ? texMadera( L.zocalo.color ) : null;
	const laton = est( 0xc8962e, 0.28, 1 );
	const marcoVentana = est( 0x1d1d1f, 0.5, 0.4 );

	for ( const nombre of [ 'fondo', 'izquierda' ] ) {
		const P = PAREDES[ nombre ];
		const hs = huecos[ nombre ];
		const cortes = [ ...new Set( [ 0, P.largo, ...hs.flatMap( ( h ) => [ h.u0, h.u1 ] ) ] ) ].sort( ( a, b ) => a - b );
		for ( let i = 0; i < cortes.length - 1; i++ ) {
			const u0 = cortes[ i ], u1 = cortes[ i + 1 ], um = ( u0 + u1 ) / 2, w = u1 - u0;
			if ( w < 0.01 ) continue;
			const h = hs.find( ( x ) => um > x.u0 && um < x.u1 );
			const tramos = h ? [ [ 0, h.y0 ], [ h.y1, ALTO ] ] : [ [ 0, ALTO ] ];
			for ( const [ y0, y1 ] of tramos ) {
				if ( y1 - y0 < 0.01 ) continue;
				const m = new THREE.Mesh( new THREE.BoxGeometry( w, y1 - y0, 0.15 ), matPared( u0, y0, w, y1 - y0 ) );
				m.castShadow = m.receiveShadow = true;
				enPared( m, nombre, um, ( y0 + y1 ) / 2, -0.075 );
			}
			// zócalo
			const tope = Math.min( 1.1, h ? h.y0 : 1.1 );
			if ( texZocalo && tope > 0.05 ) {
				const t = texZocalo.clone();
				t.needsUpdate = true;
				t.wrapS = t.wrapT = THREE.RepeatWrapping;
				t.repeat.set( w / 1.33, tope / 1.1 );
				t.offset.x = u0 / 1.33;
				const z = new THREE.Mesh( new THREE.PlaneGeometry( w, tope ), new THREE.MeshStandardMaterial( { map: t, roughness: L.zocalo.estilo === 'azulejo' ? 0.25 : 0.6 } ) );
				z.receiveShadow = true;
				enPared( z, nombre, um, tope / 2, 0.006 );
				if ( tope >= 1.09 ) enPared( caja( w, 0.05, 0.05, laton ), nombre, um, 1.12, 0.03 );
			}
		}
		// marcos de ventanas y puertas
		for ( const h of hs ) {
			if ( h.tipo === 'ventana' ) {
				for ( const [ w, hh, du, y ] of [ [ h.ancho + 0.1, 0.08, 0, h.y0 ], [ h.ancho + 0.1, 0.08, 0, h.y1 ], [ 0.08, h.y1 - h.y0, -h.ancho / 2, ( h.y0 + h.y1 ) / 2 ], [ 0.08, h.y1 - h.y0, h.ancho / 2, ( h.y0 + h.y1 ) / 2 ], [ 0.05, h.y1 - h.y0, 0, ( h.y0 + h.y1 ) / 2 ], [ h.ancho, 0.04, 0, h.y0 + ( h.y1 - h.y0 ) * 0.6 ] ] ) {
					enPared( caja( w, hh, 0.18, marcoVentana ), nombre, h.uc + du, y, -0.075 );
				}
				lugares.ventana ??= { pos: P.punto( h.uc, 1.8, 0.1 ), normal: P.normal.clone() };
			} else {
				const p = puerta( L.puerta.estilo, L.puerta.color, h.ancho, h.y1 );
				enPared( p, nombre, h.uc, 0, -0.075 );
				lugares.puerta ??= { pos: P.punto( h.uc, 1.4, 0.1 ), normal: P.normal.clone() };
				const c = P.punto( h.uc, 0, 0.9 );
				ocupado.push( { x: c.x, z: c.z, r: 1.1 } );
			}
			// máscara: por este hueco se ve lo de afuera
			const mascara = new THREE.Mesh(
				new THREE.PlaneGeometry( h.ancho, h.y1 - h.y0 ),
				new THREE.MeshBasicMaterial( { colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp } )
			);
			mascara.renderOrder = -10;
			enPared( mascara, nombre, h.uc, ( h.y0 + h.y1 ) / 2, -0.16 );
		}
	}

	/* ----- afuera: solo visible a través de los huecos ----- */
	const afuera = new THREE.Group();
	const usarTren = L.vista.tren && huecos.izquierda.length && ! L.vista.foto;
	const conFoto = !! L.vista.foto;
	const matsFondo = [];
	const fondoExterior = ( ancho, alto ) => {
		const m = new THREE.MeshBasicMaterial( { map: usarTren ? texCielo( false ) : texCalle( false ), fog: false } );
		matsFondo.push( m );
		const p = new THREE.Mesh( new THREE.PlaneGeometry( ancho, alto ), m );
		return p;
	};
	if ( huecos.izquierda.length ) {
		const f = fondoExterior( D + 30, usarTren ? 18 : 10 );
		f.rotation.y = Math.PI / 2;
		f.position.set( -W / 2 - ( usarTren ? 10 : 7 ), usarTren ? 6 : 3.2, 0 );
		afuera.add( f );
		afuera.add( en( caja( 7, 0.02, D + 30, est( 0x8d8a83, 0.9 ) ), -W / 2 - 3.6, 0, 0 ) );
	}
	if ( huecos.fondo.length ) {
		const f = fondoExterior( W + 30, 10 );
		f.position.set( 0, 3.2, -D / 2 - 7 );
		afuera.add( f );
		afuera.add( en( caja( W + 30, 0.02, 7, est( 0x8d8a83, 0.9 ) ), 0, 0, -D / 2 - 3.6 ) );
	}
	if ( usarTren ) {
		const x0 = -W / 2 - 1.4;
		afuera.add( en( caja( 2.4, 0.9, 30, est( 0x8d8a83, 0.9 ) ), x0, 0.45, 0 ) );
		afuera.add( en( caja( 0.12, 0.01, 30, est( 0xf2c230, 0.6 ) ), x0 - 0.95, 0.905, 0 ) );
		afuera.add( en( caja( 2.2, 0.2, 40, est( 0x4b4540, 1 ) ), x0 - 2.3, 0.1, 0 ) );
		for ( const dx of [ -1.9, -2.7 ] ) afuera.add( en( caja( 0.06, 0.08, 40, est( 0x1f1f22, 0.45, 0.7 ) ), x0 + dx, 0.24, 0 ) );
		anim.ventanasTren = new THREE.MeshStandardMaterial( { color: 0x2a3440, emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.2 } );
		anim.tren = tren( anim.ventanasTren, L.letrero.fondo || '#1f4d3a' );
		anim.tren.position.set( x0 - 2.3, 0, -30 );
		afuera.add( anim.tren );
	}
	const copias = new Map();
	afuera.traverse( ( o ) => {
		if ( ! o.material ) return;
		if ( ! copias.has( o.material ) ) copias.set( o.material, o.material.clone() );
		o.material = copias.get( o.material );
		Object.assign( o.material, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp } );
		o.castShadow = false;
		o.renderOrder = 1;
	} );
	if ( anim.ventanasTren ) anim.ventanasTren = copias.get( anim.ventanasTren );
	anim.exterior = matsFondo.map( ( m ) => copias.get( m ) );
	anim.exteriorTren = usarTren;
	if ( conFoto ) {
		cargarFoto( L.vista.foto, ( t ) => anim.exterior.forEach( ( m ) => {
			m.map = t;
			m.needsUpdate = true;
		} ) );
	}
	anim.exteriorFoto = conFoto;
	escena.add( afuera );

	/* ----- barra ----- */
	const B = L.barra;
	const PB = PAREDES[ B.pared ] || PAREDES.fondo;
	const largo = THREE.MathUtils.clamp( B.largo || 3.6, 1.6, PB.largo - 1.0 );
	const ucBarra = B.lado === 'inicio' ? 0.4 + largo / 2 : B.lado === 'centro' ? PB.largo / 2 : PB.largo - 0.4 - largo / 2;
	const barra = new THREE.Group();
	const madBarra = est( B.color, 0.6 );
	barra.add( en( caja( largo, 1.0, 0.7, madBarra, 0.02 ), 0, 0.5, 0 ) );
	for ( let x = -largo / 2 + 0.1; x <= largo / 2 - 0.05; x += 0.2 ) barra.add( en( caja( 0.12, 0.9, 0.02, est( B.listones || '#8a5a36', 0.55 ) ), x, 0.5, 0.36 ) );
	barra.add( en( caja( largo + 0.1, 0.06, 0.8, est( 0x2b2b2e, 0.2, 0.1 ), 0.02 ), 0, 1.03, 0 ) );
	barra.add( en( caja( largo, 0.05, 0.05, laton ), 0, 0.1, 0.37 ) );
	const maq = maquinaEspresso( L.maquina.color );
	barra.add( en( maq, -largo * 0.18, 1.06, -0.1 ) );
	barra.add( en( molino(), -largo * 0.18 + 0.75, 1.06, -0.15 ) );
	const vitUb = L.vitrina.ubicacion;
	let vitrinaObj = null;
	const finalVit = vitUb === 'barra-final' ? 1 : vitUb === 'barra-inicio' ? -1 : 0;
	if ( finalVit ) {
		vitrinaObj = vitrina( L.vitrina.productos, false, '#6e4a2f' );
		barra.add( en( vitrinaObj, finalVit * ( largo / 2 - 0.55 ), 1.06, 0.05 ) );
	}
	const pl = planta( 0.7 );
	pl.scale.setScalar( 0.55 );
	barra.add( en( pl, finalVit === -1 ? largo / 2 - 0.25 : -largo / 2 + 0.25, 1.06, -0.1 ) );
	// lámparas sobre la barra
	const nLamp = Math.max( 2, Math.round( largo / 1.2 ) );
	for ( let i = 0; i < nLamp; i++ ) {
		const l = lampara( L.lamparas.color );
		barra.add( en( l, -largo / 2 + ( largo / nLamp ) * ( i + 0.5 ), 2.45, 0.15 ) );
		anim.lamparas.push( l );
	}
	const luzBarra = new THREE.PointLight( 0xffc27a, 0, 7, 1.6 );
	barra.add( en( luzBarra, 0, 2.25, 0.4 ) );
	anim.luces.push( { luz: luzBarra, dia: 2.5, noche: 16 } );
	barra.position.copy( PB.punto( ucBarra, 0, 0.75 ) );
	barra.rotation.y = PB.rot;
	escena.add( barra );
	{
		const c = PB.punto( ucBarra, 0, 0.75 );
		const ext = largo / 2 + 0.2;
		for ( let k = -1; k <= 1; k += 0.5 ) {
			const q = PB.punto( ucBarra + k * ext, 0, 1.3 );
			ocupado.push( { x: q.x, z: q.z, r: 1.1 } );
		}
		void c;
	}
	lugares.barra = { pos: PB.punto( ucBarra - largo * 0.18, 1.5, 0.75 ), normal: PB.normal.clone() };
	if ( finalVit ) lugares.vitrina = { pos: PB.punto( ucBarra + finalVit * ( largo / 2 - 0.55 ), 1.45, 0.8 ), normal: PB.normal.clone() };
	const tazasVapor = [ { obj: maq, off: new THREE.Vector3( -0.22, 0.05, 0.3 ) } ];

	// vitrina de piso
	if ( vitUb === 'piso' ) {
		vitrinaObj = vitrina( L.vitrina.productos, true, B.color );
		const lado = B.lado === 'final' ? -1 : 1;
		let u = ucBarra + lado * ( largo / 2 + 0.7 );
		if ( u < 0.6 || u > PB.largo - 0.6 ) u = ucBarra;
		const s = u === ucBarra ? 1.9 : 0.6;
		const p = PB.punto( u, 0, s );
		vitrinaObj.position.copy( p );
		vitrinaObj.rotation.y = PB.rot;
		escena.add( vitrinaObj );
		ocupado.push( { x: p.x, z: p.z, r: 0.9 } );
		lugares.vitrina = { pos: PB.punto( u, 1.3, s ), normal: PB.normal.clone() };
	}

	/* ----- pizarra, letrero, reloj, repisas, afiches ----- */
	if ( L.pizarra.mostrar ) {
		const marco = caja( Math.min( 2.7, largo ), 1.35, 0.06, est( 0x4a3020, 0.6 ), 0.02 );
		enPared( marco, B.pared, ucBarra, 2.25, 0.03 );
		const pz = new THREE.Mesh( new THREE.PlaneGeometry( Math.min( 2.56, largo - 0.14 ), 1.2 ), new THREE.MeshStandardMaterial( { roughness: 0.95 } ) );
		enPared( pz, B.pared, ucBarra, 2.25, 0.065 );
		anim.pizarra = pz;
		lugares.pizarra = { pos: PB.punto( ucBarra, 2.35, 0.1 ), normal: PB.normal.clone() };
	}
	if ( L.letrero.mostrar ) {
		const matL = new THREE.MeshStandardMaterial( { roughness: 0.3, metalness: 0.1 } );
		const letrero = new THREE.Mesh( new THREE.PlaneGeometry( 2.2, 0.43 ), matL );
		enPared( letrero, L.letrero.pared, uDe( L.letrero.pared, L.letrero.pos ), 3.0, 0.08 );
		anim.letrero = { mesh: letrero, mat: matL };
		lugares.letrero = { pos: letrero.position.clone(), normal: ( PAREDES[ L.letrero.pared ] || PAREDES.fondo ).normal.clone() };
		if ( L.letrero.logo ) {
			cargarFoto( L.letrero.logo, ( t, aspecto ) => {
				// Placa de color con el logo encima
				matL.map = null;
				matL.color.set( L.letrero.fondo );
				matL.needsUpdate = true;
				const h = 0.5, w = Math.min( 2.6, h * aspecto );
				const logo = new THREE.Mesh( new THREE.PlaneGeometry( w, h ), new THREE.MeshStandardMaterial( { map: t, transparent: true, roughness: 0.4 } ) );
				letrero.scale.set( ( w + 0.3 ) / 2.2, ( h + 0.16 ) / 0.43, 1 );
				logo.position.copy( letrero.position );
				logo.rotation.copy( letrero.rotation );
				logo.translateZ( 0.01 );
				escena.add( logo );
				anim.letrero.conLogo = true;
			} );
		}
	}
	if ( L.reloj.mostrar ) {
		anim.reloj = reloj();
		enPared( anim.reloj, L.reloj.pared, uDe( L.reloj.pared, L.reloj.pos ), 2.5, 0.02 );
		lugares.reloj = { pos: anim.reloj.position.clone(), normal: ( PAREDES[ L.reloj.pared ] || PAREDES.fondo ).normal.clone() };
	}
	if ( L.repisas.mostrar ) {
		const colores = [ 0xc8962e, 0x8c5a3a, 0x3f6e57, 0xe9dcc4, 0x6b3b2a ];
		const ur = uDe( L.repisas.pared, L.repisas.pos );
		for ( const y of [ 1.6, 2.2 ] ) {
			enPared( caja( 1.9, 0.05, 0.3, est( 0x8a5a36, 0.55 ) ), L.repisas.pared, ur, y, 0.15 );
			for ( let i = 0; i < 6; i++ ) {
				const bolsa = i % 2 === 0;
				const m = bolsa ? caja( 0.16, 0.26, 0.11, est( colores[ ( i + y * 10 ) % 5 | 0 ], 0.85 ), 0.02 ) : cilindro( 0.07, 0.07, 0.22, new THREE.MeshPhysicalMaterial( { color: 0xe8f0ea, roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.6 } ) );
				enPared( m, L.repisas.pared, ur - 0.75 + i * 0.3, y + ( bolsa ? 0.155 : 0.135 ), 0.15 );
			}
		}
	}
	for ( const af of L.afiches || [] ) {
		if ( ! af.foto ) continue;
		const alto = { chico: 0.6, mediano: 0.9, grande: 1.3 }[ af.tamano ] || 0.9;
		const marco = caja( alto * 0.75 + 0.08, alto + 0.08, 0.04, est( af.marco || '#1d1d1f', 0.5 ) );
		const foto = new THREE.Mesh( new THREE.PlaneGeometry( alto * 0.75, alto ), new THREE.MeshStandardMaterial( { color: 0xdddddd, roughness: 0.7 } ) );
		const u = uDe( af.pared, af.pos );
		const y = af.alto || 1.9;
		enPared( marco, af.pared, u, y, 0.025 );
		enPared( foto, af.pared, u, y, 0.05 );
		cargarFoto( af.foto, ( t, aspecto ) => {
			const w = alto * aspecto;
			foto.geometry.dispose();
			foto.geometry = new THREE.PlaneGeometry( w, alto );
			marco.scale.x = ( w + 0.08 ) / ( alto * 0.75 + 0.08 );
			foto.material.map = t;
			foto.material.color.set( 0xffffff );
			foto.material.needsUpdate = true;
		} );
	}

	/* ----- mesas: se ubican solas en el espacio libre ----- */
	const M = L.mesas;
	const sep = M.estilo === 'larga' ? 2.6 : 1.9;
	const radio = M.estilo === 'larga' ? 1.3 : 0.9;
	const candidatos = [];
	for ( let x = -W / 2 + 1.1; x <= W / 2 - 0.9; x += 0.25 ) {
		for ( let z = -D / 2 + 1.1; z <= D / 2 - 0.9; z += 0.25 ) {
			if ( ocupado.some( ( o ) => Math.hypot( o.x - x, o.z - z ) < o.r + radio * 0.7 ) ) continue;
			// preferir el centro-frente del local
			candidatos.push( { x, z, p: -Math.hypot( x - W * 0.02, z - D * 0.12 ) } );
		}
	}
	candidatos.sort( ( a, b ) => b.p - a.p );
	const mesas = [];
	for ( const c of candidatos ) {
		if ( mesas.length >= ( M.cantidad ?? 2 ) ) break;
		if ( mesas.some( ( m ) => Math.hypot( m.x - c.x, m.z - c.z ) < sep ) ) continue;
		mesas.push( c );
	}
	mesas.forEach( ( c, i ) => {
		const m = mesaCompleta( M.estilo, M.color, M.sillas, true );
		m.position.set( c.x, 0, c.z );
		if ( M.estilo === 'bistro' && i % 2 ) m.rotation.y = Math.PI / 2;
		escena.add( m );
		ocupado.push( { x: c.x, z: c.z, r: radio } );
		m.userData.tazas.forEach( ( t ) => tazasVapor.push( { obj: t, off: new THREE.Vector3( 0, 0.12, 0 ) } ) );
		if ( i === 0 ) lugares.mesa = { pos: new THREE.Vector3( c.x, m.userData.alto + 0.2, c.z ), normal: new THREE.Vector3( 0.45, 0.35, 0.82 ).normalize() };
	} );
	if ( L.alfombra.mostrar && mesas[ 0 ] ) {
		escena.add( en( caja( M.estilo === 'larga' ? 3 : 2.2, 0.01, 1.6, est( L.alfombra.color, 0.95 ) ), mesas[ 0 ].x, 0.008, mesas[ 0 ].z ) );
	}

	/* ----- plantas ----- */
	const rincones = [ [ -W / 2 + 0.55, D / 2 - 0.6, 1.5 ], [ -W / 2 + 0.5, -D / 2 + 0.55, 0.9 ], [ W / 2 - 0.55, D / 2 - 0.6, 1.2 ], [ W / 2 - 0.5, -D / 2 + 0.55, 1.1 ] ];
	let puestas = 0;
	for ( const [ x, z, alto ] of rincones ) {
		if ( puestas >= ( L.plantas ?? 2 ) ) break;
		if ( ocupado.some( ( o ) => Math.hypot( o.x - x, o.z - z ) < o.r * 0.8 ) ) continue;
		if ( B.pared === 'fondo' && z < -D / 2 + 1.3 && Math.abs( x - PB.punto( ucBarra, 0 ).x ) < largo / 2 + 0.4 ) continue;
		if ( B.pared === 'izquierda' && x < -W / 2 + 1.3 && Math.abs( z - PB.punto( ucBarra, 0 ).z ) < largo / 2 + 0.4 ) continue;
		const p = planta( alto );
		if ( alto < 1 ) p.scale.setScalar( 0.75 );
		escena.add( en( p, x, 0, z ) );
		puestas++;
	}

	/* ----- vapor ----- */
	const texV = texVapor();
	for ( const { obj, off } of tazasVapor ) {
		for ( let i = 0; i < 6; i++ ) {
			const s = new THREE.Sprite( new THREE.SpriteMaterial( { map: texV, transparent: true, depthWrite: false, opacity: 0 } ) );
			s.userData = { obj, off, fase: i / 6 };
			escena.add( s );
			anim.vapor.push( s );
		}
	}

	/* ----- luz del salón ----- */
	const luzSalon = new THREE.PointLight( 0xffcf8f, 0, 9, 1.6 );
	const centro = mesas[ 0 ] || { x: 0, z: 0.5 };
	luzSalon.position.set( centro.x + 0.3, 2.6, centro.z + 0.2 );
	escena.add( luzSalon );
	anim.luces.push( { luz: luzSalon, dia: 1.5, noche: 12 } );
	if ( mesas[ 0 ] ) {
		const l = lampara( '#c8962e', 0.9 );
		l.scale.setScalar( 1.2 );
		escena.add( en( l, mesas[ 0 ].x, 2.6, mesas[ 0 ].z ) );
		anim.lamparas.push( l );
	}

	const escala = Math.max( W / 8, D / 6 ) * ( W > 8 ? 1.1 : 1 );
	return { anim, lugares, W, D, escala, huecos };
}

export { texPizarra, texLetrero, texCielo, texCalle, PRODUCTOS_VITRINA, tono };
