/*
 * Campo de partículas a pantalla completa. Pasa de una formación a otra (galaxia, cúmulo, retícula...)
 * con una ráfaga a mitad de camino, y las partículas cerca del cursor se iluminan y se apartan.
 * Todo el movimiento corre en la GPU: en cada cuadro solo cambian unos pocos números.
 */
import {
	WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Points,
	AdditiveBlending, Color, Vector2, Vector3,
} from 'three';
import { forma, MOVIMIENTO } from './formas.js';

const VERT = /* glsl */ `
uniform float uMezcla, uTiempo, uPixel, uAspecto, uRatonFuerza;
uniform vec4 uModoDesde, uModoHacia;
uniform vec3 uDC1, uDC2, uHC1, uHC2;
uniform vec2 uRaton;
attribute vec3 aDesde, aHacia;
attribute float aLuzDesde, aLuzHacia;
attribute vec4 aSemilla;
varying vec3 vColor;
varying float vLuz;

vec3 mover( vec3 p, vec4 modo, float t ) {
	float r = length( p.xz );
	float a = t * modo.x * ( 0.35 + 1.6 / ( 1.0 + r ) );
	float c = cos( a ), s = sin( a );
	p.xz = mat2( c, -s, s, c ) * p.xz;
	if ( modo.z > 0.0 ) p.z = mod( p.z + t * 2.4 + 13.0, 26.0 ) - 13.0;
	return p;
}
float pulso( vec3 p, vec4 modo, float t ) {
	if ( modo.y <= 0.0 ) return 0.0;
	// Ondas de datos que corren por el piso y suben por el bloque
	float piso = step( p.y, -2.0 ) * pow( max( 0.0, sin( length( p.xz ) * 1.1 - t * 2.6 ) ), 14.0 );
	float bloque = step( -2.0, p.y ) * pow( max( 0.0, sin( p.y * 2.2 - t * 3.0 + p.x ) ), 20.0 );
	return modo.y * ( piso * 1.4 + bloque * 0.9 );
}

void main() {
	float m = smoothstep( aSemilla.x * 0.45, aSemilla.x * 0.45 + 0.55, uMezcla );
	vec3 a = mover( aDesde, uModoDesde, uTiempo );
	vec3 b = mover( aHacia, uModoHacia, uTiempo );
	vec3 p = mix( a, b, m );

	// Ráfaga: a mitad del cambio las partículas se arremolinan y se abren
	float rafaga = sin( 3.14159 * m );
	float g = rafaga * ( 1.0 + aSemilla.y );
	float c = cos( g ), s = sin( g );
	p.xz = mat2( c, -s, s, c ) * p.xz;
	p += ( aSemilla.yzw - 0.5 ) * rafaga * 2.6;

	float luz = mix( aLuzDesde + pulso( a, uModoDesde, uTiempo ), aLuzHacia + pulso( b, uModoHacia, uTiempo ), m );
	luz *= 0.78 + 0.22 * sin( uTiempo * ( 0.8 + aSemilla.y * 2.5 ) + aSemilla.z * 40.0 );

	vec4 mv = modelViewMatrix * vec4( p, 1.0 );
	gl_Position = projectionMatrix * mv;

	// El cursor es una luz: ilumina y aparta las partículas cercanas
	vec2 d = gl_Position.xy / gl_Position.w - uRaton;
	d.x *= uAspecto;
	float cerca = exp( -dot( d, d ) * 14.0 ) * uRatonFuerza;
	gl_Position.xy += normalize( d + 1e-5 ) * cerca * 0.05 * gl_Position.w;
	luz += cerca * 1.4;

	vec3 col = mix( mix( uDC1, uDC2, aSemilla.w ), mix( uHC1, uHC2, aSemilla.w ), m );
	vColor = mix( col, vec3( 1.0, 0.97, 0.94 ), clamp( luz * luz * 0.35, 0.0, 0.7 ) );
	vLuz = luz;
	float tam = mix( uModoDesde.w, uModoHacia.w, m );
	gl_PointSize = uPixel * tam * ( 0.7 + luz * 1.5 ) * ( 9.0 / -mv.z );
}
`;

const FRAG = /* glsl */ `
uniform float uIntensidad;
varying vec3 vColor;
varying float vLuz;
void main() {
	float d = length( gl_PointCoord - 0.5 );
	float a = smoothstep( 0.5, 0.0, d );
	a *= a;
	gl_FragColor = vec4( vColor * uIntensidad * ( 0.35 + vLuz ), a );
}
`;

export function crearCampo( lienzo, { movil, paleta } ) {
	const renderer = new WebGLRenderer( { canvas: lienzo, antialias: false, alpha: true, powerPreference: 'high-performance' } );
	renderer.setPixelRatio( Math.min( window.devicePixelRatio || 1, movil ? 1 : 1.5 ) );
	renderer.setClearColor( 0x000000, 0 );
	const escena = new Scene();
	const camara = new PerspectiveCamera( 50, 1, 0.1, 100 );

	const nucleos = navigator.hardwareConcurrency || 4;
	const n = Math.round( ( movil ? 14000 : 46000 ) * ( nucleos <= 4 ? 0.65 : 1 ) );

	const geo = new BufferGeometry();
	const desde = new BufferAttribute( new Float32Array( n * 3 ), 3 );
	const hacia = new BufferAttribute( new Float32Array( n * 3 ), 3 );
	const luzDesde = new BufferAttribute( new Float32Array( n ), 1 );
	const luzHacia = new BufferAttribute( new Float32Array( n ), 1 );
	const semilla = new Float32Array( n * 4 );
	for ( let i = 0; i < semilla.length; i++ ) semilla[ i ] = Math.random();
	geo.setAttribute( 'position', desde ); // three.js necesita "position" para contar los puntos
	geo.setAttribute( 'aDesde', desde );
	geo.setAttribute( 'aHacia', hacia );
	geo.setAttribute( 'aLuzDesde', luzDesde );
	geo.setAttribute( 'aLuzHacia', luzHacia );
	geo.setAttribute( 'aSemilla', new BufferAttribute( semilla, 4 ) );
	geo.boundingSphere = null;

	const u = {
		uMezcla: { value: 0 },
		uTiempo: { value: 0 },
		uPixel: { value: 1 },
		uAspecto: { value: 1 },
		uIntensidad: { value: movil ? 2.1 : 1.5 },
		uRaton: { value: new Vector2( 9, 9 ) },
		uRatonFuerza: { value: 0 },
		uModoDesde: { value: [ 0, 0, 0, 1 ] },
		uModoHacia: { value: [ 0, 0, 0, 1 ] },
		uDC1: { value: new Color() },
		uDC2: { value: new Color() },
		uHC1: { value: new Color() },
		uHC2: { value: new Color() },
	};
	const puntos = new Points( geo, new ShaderMaterial( { uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending } ) );
	puntos.frustumCulled = false;
	escena.add( puntos );

	/* Colores de cada forma, a partir de la paleta del sitio */
	const colores = {
		galaxia: [ paleta.luz1, paleta.luz2 ],
		cumulo: [ paleta.luz2, paleta.calido ],
		reticula: [ paleta.complemento, paleta.luz1 ],
		anillo: [ paleta.luz1, paleta.complemento ],
		esfera: [ paleta.complemento, paleta.luz2 ],
		estrellas: [ paleta.blanco, paleta.luz1 ],
	};
	const modo = ( f ) => {
		const mv = MOVIMIENTO[ f ] || MOVIMIENTO.galaxia;
		return [ mv.giro, mv.pulso, mv.viaje, mv.tamano ];
	};
	let actual = [ null, null ];
	function par( a, b ) {
		if ( actual[ 0 ] === a && actual[ 1 ] === b ) return;
		const fa = forma( a, n );
		const fb = forma( b, n );
		desde.array.set( fa.p );
		hacia.array.set( fb.p );
		luzDesde.array.set( fa.l );
		luzHacia.array.set( fb.l );
		[ desde, hacia, luzDesde, luzHacia ].forEach( ( at ) => ( at.needsUpdate = true ) );
		u.uModoDesde.value = modo( a );
		u.uModoHacia.value = modo( b );
		u.uDC1.value.set( colores[ a ]?.[ 0 ] || paleta.luz1 );
		u.uDC2.value.set( colores[ a ]?.[ 1 ] || paleta.luz2 );
		u.uHC1.value.set( colores[ b ]?.[ 0 ] || paleta.luz1 );
		u.uHC2.value.set( colores[ b ]?.[ 1 ] || paleta.luz2 );
		actual = [ a, b ];
	}

	/* Cámara: cada forma tiene su inclinación y distancia; se mezclan durante el cambio */
	const objetivo = new Vector3();
	function camaraPara( f ) {
		return MOVIMIENTO[ f ] || MOVIMIENTO.galaxia;
	}

	let ancho = 1;
	let alto = 1;
	function medir() {
		ancho = lienzo.clientWidth || window.innerWidth;
		alto = lienzo.clientHeight || window.innerHeight;
		renderer.setSize( ancho, alto, false );
		camara.aspect = ancho / alto;
		camara.updateProjectionMatrix();
		u.uAspecto.value = camara.aspect;
		u.uPixel.value = renderer.getPixelRatio() * Math.min( alto / 900, 1.2 ) * ( movil ? 2.6 : 1.7 );
	}
	medir();

	return {
		n,
		medir,
		/* a, b: formas; m: 0..1 entre ellas; lado: corrimiento horizontal (-1 a 1); raton: {x, y, fuerza} en -1..1 */
		dibujar( t, a, b, m, lado, raton ) {
			par( a, b );
			const ca = camaraPara( a );
			const cb = camaraPara( b );
			const k = m * m * ( 3 - 2 * m );
			const inc = ca.inclinacion + ( cb.inclinacion - ca.inclinacion ) * k;
			let dist = ca.distancia + ( cb.distancia - ca.distancia ) * k;
			if ( camara.aspect < 1 ) dist *= 1 + ( 1 - camara.aspect ) * 0.75;
			const px = raton.x * 0.5;
			const py = raton.y * 0.35;
			objetivo.set( -lado * 3.2, 0, 0 );
			camara.position.set( objetivo.x + Math.sin( px ) * dist * 0.08, Math.sin( inc ) * dist + py, Math.cos( inc ) * dist );
			camara.lookAt( objetivo );
			u.uMezcla.value = m;
			u.uTiempo.value = t;
			u.uRaton.value.set( raton.x, raton.y );
			u.uRatonFuerza.value = raton.fuerza;
			renderer.render( escena, camara );
		},
		destruir() {
			geo.dispose();
			renderer.dispose();
		},
	};
}
