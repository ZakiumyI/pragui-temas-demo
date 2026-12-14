/**
 * Paisaje con niebla que se despeja y amanece según un progreso de 0 a 1.
 * Lo usan "Camino" (una sección) y "Recorrido" (la página completa como película).
 * El terreno se calcula aquí en JavaScript para poder apoyar árboles y la consulta sobre él.
 */
import * as THREE from 'three';
import { RUIDO, colorTema } from './glsl.js';
import { fbm2, azar } from './ruido.js';

const NIEBLA = /* glsl */ `
uniform vec3 uNiebla, uCamara, uSolDir, uSolColor;
uniform float uDensidad, uLuz;
float factorNiebla(vec3 w){
	float d = length(w - uCamara);
	float n = 1.0 - exp(-pow(d*uDensidad, 1.6));
	n = max(n, (1.0 - smoothstep(-1.5, 4.0, w.y))*uDensidad*7.0);
	return clamp(n, 0.0, 1.0);
}`;

const SOLIDO_VERT = /* glsl */ `
uniform vec3 uColor;
varying vec3 vMundo, vNormal, vColor;
void main(){
	vec4 pos = vec4(position, 1.0);
	vec3 nor = normal;
	vColor = uColor;
	#ifdef USE_INSTANCING
		pos = instanceMatrix*pos;
		nor = mat3(instanceMatrix)*nor;
	#endif
	#ifdef USE_INSTANCING_COLOR
		vColor = instanceColor;
	#endif
	vec4 w = modelMatrix*pos;
	vMundo = w.xyz;
	vNormal = normalize(mat3(modelMatrix)*nor);
	gl_Position = projectionMatrix*viewMatrix*w;
}`;

const SOLIDO_FRAG = /* glsl */ `
uniform float uEmisivo;
varying vec3 vMundo, vNormal, vColor;
${ NIEBLA }
void main(){
	vec3 N = normalize(vNormal);
	float dif = max(dot(N, normalize(uSolDir)), 0.0);
	vec3 col = vColor*(0.58 + dif*0.7*uLuz);
	col = mix(col, vColor, uEmisivo);
	float n = factorNiebla(vMundo)*(1.0 - uEmisivo*0.55);
	gl_FragColor = vec4(mix(col, uNiebla, n), 1.0);
	#include <colorspace_fragment>
}`;

const TERRENO_FRAG = /* glsl */ `
uniform vec3 uBajo, uAlto, uSendero;
uniform float uCurva;
varying vec3 vMundo, vNormal, vColor;
${ NIEBLA }
void main(){
	vec3 N = normalize(vNormal);
	float dif = max(dot(N, normalize(uSolDir)), 0.0);
	vec3 col = mix(uBajo, uAlto, smoothstep(-1.0, 8.0, vMundo.y));
	float sendero = 1.0 - smoothstep(0.6, 1.6, abs(vMundo.x - sin(vMundo.z*uCurva)*5.0));
	col = mix(col, uSendero, sendero*0.7);
	col *= 0.62 + dif*0.75*uLuz;
	col = mix(col, col*uSolColor*1.25, pow(dif, 3.0)*0.35*uLuz);
	gl_FragColor = vec4(mix(col, uNiebla, factorNiebla(vMundo)), 1.0);
	#include <colorspace_fragment>
}`;

const CIELO_VERT = /* glsl */ `
varying vec3 vDir;
void main(){
	vDir = normalize(position);
	vec4 p = projectionMatrix*modelViewMatrix*vec4(position, 1.0);
	gl_Position = p.xyww;
}`;

const CIELO_FRAG = /* glsl */ `
uniform vec3 uHorizonte, uCenit, uSolColor, uSolDir;
uniform float uSol;
varying vec3 vDir;
void main(){
	vec3 d = normalize(vDir);
	vec3 col = mix(uHorizonte, uCenit, smoothstep(-0.05, 0.6, d.y));
	float s = max(dot(d, normalize(uSolDir)), 0.0);
	col += uSolColor*(pow(s, 900.0)*1.2 + pow(s, 12.0)*0.35 + pow(s, 3.0)*0.12)*uSol;
	gl_FragColor = vec4(col, 1.0);
	#include <colorspace_fragment>
}`;

const BRUMA_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
const BRUMA_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uT, uOpacidad, uSemilla;
varying vec2 vUv;
${ RUIDO }
void main(){
	float n = fbm(vec3(vUv*vec2(3.0, 1.2) + vec2(uT*0.02 + uSemilla, 0.0), uT*0.03 + uSemilla));
	float borde = smoothstep(0.0, 0.25, vUv.y)*(1.0 - smoothstep(0.55, 1.0, vUv.y))*smoothstep(0.0, 0.15, vUv.x)*(1.0 - smoothstep(0.85, 1.0, vUv.x));
	gl_FragColor = vec4(uColor, smoothstep(-0.25, 0.45, n)*borde*uOpacidad);
	#include <colorspace_fragment>
}`;

const mezcla = ( a, b, t ) => a + ( b - a ) * t;
const suave = ( x ) => x * x * ( 3 - 2 * x );
const escalon = ( a, b, x ) => suave( Math.min( Math.max( ( x - a ) / ( b - a ), 0 ), 1 ) );
const CURVA = 0.045;
const curva = ( z ) => Math.sin( z * CURVA ) * 5;

/**
 * @param {HTMLElement} raiz     Elemento cuyo tamaño en pantalla decide si se dibuja.
 * @param {HTMLElement} lienzo   Donde va el canvas.
 * @param {object}      op       { largo: distancia que se recorre, casa: poner la consulta al final }
 */
export function crearPaisaje( raiz, lienzo, op = {} ) {
	const largo = op.largo || 60;
	const conCasa = !! op.casa;
	const movil = window.matchMedia( '(max-width: 781px)' ).matches;
	const renderer = new THREE.WebGLRenderer( { antialias: ! movil, powerPreference: 'high-performance' } );
	renderer.setPixelRatio( movil ? 1 : Math.min( window.devicePixelRatio, 1.75 ) );
	lienzo.appendChild( renderer.domElement );
	const escena = new THREE.Scene();
	const camara = new THREE.PerspectiveCamera( 50, 1, 0.1, 700 );

	/* Paleta del sitio */
	const C = ( slug, r ) => new THREE.Color( colorTema( raiz, slug, r ) );
	const base = C( 'base', '#f3f4ef' );
	const acento = C( 'acento', '#3d5a4c' );
	const destaque = C( 'destaque', '#8a6a2f' );
	const apagado = C( 'apagado', '#58635c' );
	const suaveC = C( 'suave', '#e5e9df' );
	const pal = {
		nieblaIni: suaveC.clone().lerp( apagado, 0.45 ).multiplyScalar( 0.95 ),
		nieblaFin: base.clone().lerp( destaque, 0.18 ),
		cenitIni: suaveC.clone().lerp( apagado, 0.6 ).multiplyScalar( 0.88 ),
		cenitFin: base.clone().lerp( acento, 0.3 ).lerp( new THREE.Color( '#9fc3dc' ), 0.35 ),
		sol: base.clone().lerp( destaque, 0.55 ).multiplyScalar( 1.15 ),
	};

	/* Uniformes compartidos por todo lo que tiene niebla */
	const U = {
		uNiebla: { value: new THREE.Color() },
		uCamara: { value: camara.position },
		uSolDir: { value: new THREE.Vector3() },
		uSolColor: { value: pal.sol },
		uDensidad: { value: 0.07 },
		uLuz: { value: 0.3 },
	};
	const solido = ( color, emisivo = 0 ) =>
		new THREE.ShaderMaterial( {
			vertexShader: SOLIDO_VERT,
			fragmentShader: SOLIDO_FRAG,
			uniforms: { ...U, uColor: { value: new THREE.Color( color ) }, uEmisivo: { value: emisivo } },
		} );

	/* Terreno */
	const zCasa = -largo - 26;
	let hCasa = 0;
	function alturaBase( x, z ) {
		const cerros = fbm2( x * 0.028, z * 0.028 ) * 11 + fbm2( x * 0.09 + 31, z * 0.09 ) * 1.6;
		const valle = escalon( 2.5, 16, Math.abs( x - curva( z ) ) );
		return cerros * mezcla( 0.12, 1, valle ) + valle * 3.5 - 2;
	}
	if ( conCasa ) hCasa = alturaBase( curva( zCasa ), zCasa ) + 0.2;
	function altura( x, z ) {
		const h = alturaBase( x, z );
		if ( ! conCasa ) return h;
		const d = Math.hypot( x - curva( zCasa ), z - zCasa );
		return mezcla( hCasa, h, escalon( 7, 14, d ) );
	}

	const zIni = 60;
	const zFin = zCasa - 120;
	const geo = new THREE.PlaneGeometry( 260, zIni - zFin, movil ? 70 : 190, Math.round( ( zIni - zFin ) / ( movil ? 3.4 : 1.4 ) ) ).rotateX( -Math.PI / 2 );
	geo.translate( 0, 0, ( zIni + zFin ) / 2 );
	const pos = geo.attributes.position;
	for ( let i = 0; i < pos.count; i++ ) pos.setY( i, altura( pos.getX( i ), pos.getZ( i ) ) );
	geo.computeVertexNormals();
	const terreno = new THREE.Mesh(
		geo,
		new THREE.ShaderMaterial( {
			vertexShader: SOLIDO_VERT,
			fragmentShader: TERRENO_FRAG,
			uniforms: {
				...U,
				uColor: { value: new THREE.Color() },
				uBajo: { value: acento.clone().multiplyScalar( 0.9 ) },
				uAlto: { value: acento.clone().lerp( base, 0.4 ) },
				uSendero: { value: base.clone().lerp( destaque, 0.25 ) },
				uCurva: { value: CURVA },
			},
		} )
	);
	escena.add( terreno );

	/* Bosque a los costados del sendero */
	const rnd = azar( 11 );
	const arboles = [];
	const total = movil ? 260 : 1400;
	for ( let k = 0; k < total * 4 && arboles.length < total; k++ ) {
		const z = mezcla( zCasa - 60, zIni - 10, rnd() );
		const x = ( rnd() - 0.5 ) * 170;
		const d = Math.abs( x - curva( z ) );
		if ( fbm2( x * 0.05 + 7, z * 0.05 ) < -0.05 ) continue;
		if ( d < 7 || rnd() > escalon( 7, 26, d ) * 0.95 ) continue;
		if ( conCasa && Math.hypot( x - curva( zCasa ), z - zCasa ) < 12 ) continue;
		arboles.push( [ x, altura( x, z ), z, 1.6 + rnd() * 2.2, 0.55 + rnd() * 0.45, rnd() ] );
	}
	const copa = new THREE.ConeGeometry( 1, 1, 7 ).translate( 0, 0.5, 0 );
	const bosque = new THREE.InstancedMesh( copa, solido( '#ffffff' ), arboles.length );
	const m4 = new THREE.Matrix4();
	const tono = new THREE.Color();
	arboles.forEach( ( [ x, y, z, alto, ancho, r ], i ) => {
		m4.makeScale( ancho, alto, ancho ).setPosition( x, y - 0.2, z );
		bosque.setMatrixAt( i, m4 );
		bosque.setColorAt( i, tono.copy( acento ).multiplyScalar( 0.5 + r * 0.25 ) );
	} );
	escena.add( bosque );

	/* Arbustos y piedras al borde del sendero: pasan cerca de la cámara y hacen sentir el avance */
	const bordes = [];
	for ( let z = zIni - 20; z > ( conCasa ? zCasa + 10 : -largo - 30 ); z -= movil ? 3 : 1.6 ) {
		for ( const lado of [ -1, 1 ] ) {
			if ( rnd() < 0.35 ) continue;
			const x = curva( z ) + lado * ( 2.2 + rnd() * 3.5 );
			bordes.push( [ x, altura( x, z ), z + rnd(), 0.3 + rnd() * 0.55, rnd() ] );
		}
	}
	const mata = new THREE.IcosahedronGeometry( 1, 0 );
	const arbustos = new THREE.InstancedMesh( mata, solido( '#ffffff' ), bordes.length );
	bordes.forEach( ( [ x, y, z, s, r ], i ) => {
		const piedra = r > 0.78;
		m4.makeScale( s * ( piedra ? 1.1 : 1.3 ), s * ( piedra ? 0.6 : 0.9 ), s * ( piedra ? 0.9 : 1.2 ) ).setPosition( x, y + s * 0.25, z );
		arbustos.setMatrixAt( i, m4 );
		arbustos.setColorAt( i, piedra ? tono.copy( apagado ).multiplyScalar( 0.75 + r * 0.2 ) : tono.copy( acento ).multiplyScalar( 0.55 + r * 0.3 ) );
	} );
	escena.add( arbustos );

	/* La consulta al final del sendero */
	if ( conCasa ) {
		const casa = new THREE.Group();
		const muro = base.clone().lerp( destaque, 0.12 );
		const cuerpo = new THREE.Mesh( new THREE.BoxGeometry( 4.4, 3, 3.6 ), solido( muro ) );
		cuerpo.position.y = 1.5;
		const techo = new THREE.Mesh( new THREE.ConeGeometry( 3.6, 2, 4 ).rotateY( Math.PI / 4 ), solido( acento.clone().multiplyScalar( 0.55 ) ) );
		techo.scale.set( 1, 1, 0.82 );
		techo.position.y = 4;
		const luz = new THREE.Color( '#ffd08a' );
		const ventana = new THREE.Mesh( new THREE.PlaneGeometry( 1.1, 0.9 ), solido( luz, 1 ) );
		ventana.position.set( 1.1, 1.8, 1.81 );
		const ventana2 = ventana.clone();
		ventana2.position.x = -1.1;
		const puerta = new THREE.Mesh( new THREE.PlaneGeometry( 0.8, 1.6 ), solido( acento.clone().multiplyScalar( 0.5 ) ) );
		puerta.position.set( 0, 0.8, 1.81 );
		const halo = new THREE.Mesh(
			new THREE.PlaneGeometry( 9, 6 ),
			new THREE.ShaderMaterial( {
				transparent: true,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
				uniforms: { uColor: { value: luz }, uFuerza: { value: 0.25 } },
				vertexShader: BRUMA_VERT,
				fragmentShader: 'uniform vec3 uColor; uniform float uFuerza; varying vec2 vUv; void main(){ float d = length((vUv - vec2(0.5, 0.42))*vec2(1.0, 1.4)); gl_FragColor = vec4(uColor, pow(max(1.0 - d*2.0, 0.0), 2.0)*uFuerza); }',
			} )
		);
		halo.position.set( 0, 1.8, 1.9 );
		casa.add( cuerpo, techo, ventana, ventana2, puerta, halo );
		casa.position.set( curva( zCasa ), hCasa, zCasa );
		casa.rotation.y = -0.15;
		escena.add( casa );
	}

	/* Cielo */
	const cenit = new THREE.Color();
	const cielo = new THREE.Mesh(
		new THREE.SphereGeometry( 550, movil ? 20 : 32, movil ? 10 : 16 ),
		new THREE.ShaderMaterial( {
			vertexShader: CIELO_VERT,
			fragmentShader: CIELO_FRAG,
			side: THREE.BackSide,
			depthWrite: false,
			uniforms: { uHorizonte: U.uNiebla, uCenit: { value: cenit }, uSolColor: U.uSolColor, uSolDir: U.uSolDir, uSol: { value: 0 } },
		} )
	);
	cielo.renderOrder = -1;
	escena.add( cielo );

	/* Bancos de niebla repartidos por el camino */
	const brumas = [];
	const nBrumas = Math.max( 5, Math.round( largo / 18 ) );
	for ( let i = 0; i < nBrumas; i++ ) {
		const z = mezcla( 12, -largo - 10, i / ( nBrumas - 1 ) );
		const m = new THREE.Mesh(
			new THREE.PlaneGeometry( 70, 16 ),
			new THREE.ShaderMaterial( {
				vertexShader: BRUMA_VERT,
				fragmentShader: BRUMA_FRAG,
				transparent: true,
				depthWrite: false,
				uniforms: { uColor: U.uNiebla, uT: { value: 0 }, uOpacidad: { value: 1 }, uSemilla: { value: i * 7.3 } },
			} )
		);
		m.position.set( curva( z ) + ( i % 2 ? 6 : -6 ), altura( curva( z ), z ) + 3, z );
		m.userData.i = i / ( nBrumas - 1 );
		escena.add( m );
		brumas.push( m );
	}

	/* Tamaño y dibujo */
	function ajustar() {
		const w = lienzo.clientWidth || 1;
		const h = lienzo.clientHeight || 1;
		renderer.setSize( w, h, false );
		camara.aspect = w / h;
		camara.fov = w / h < 0.8 ? 56 : 50;
		camara.updateProjectionMatrix();
	}
	new ResizeObserver( ajustar ).observe( lienzo );
	ajustar();

	let visible = true;
	new IntersectionObserver( ( [ e ] ) => ( visible = e.isIntersecting ), { rootMargin: '100px' } ).observe( raiz );

	let progreso = 0;
	let actual = 0;
	const mira = new THREE.Vector3();
	const camFin = conCasa ? zCasa + 24 : -largo;

	// En el celular la cámara sigue al dedo más de cerca (si no, se siente que arrastra).
	const seguir = movil ? 0.22 : 0.1;
	function dibujar( t ) {
		actual += ( progreso - actual ) * seguir;
		if ( Math.abs( progreso - actual ) < 0.00005 ) actual = progreso;
		const p = actual;
		const z = mezcla( 34, camFin, suave( Math.min( p * 1.02, 1 ) ) );
		const subir = suave( escalon( 0.7, 1, p ) );
		camara.position.set( curva( z ), Math.max( altura( curva( z ), z ), 0 ) + mezcla( 3.2, 6.5, subir ), z );
		if ( conCasa ) {
			const objetivo = escalon( 0.75, 1, p );
			mira.set( mezcla( curva( z - 25 ), curva( zCasa ), objetivo ), mezcla( 2.4, hCasa + 2.5, objetivo ), mezcla( z - 25, zCasa, objetivo ) );
		} else {
			mira.set( curva( z - 25 ), mezcla( 2.2, 3.5, p ), z - 25 );
		}
		camara.lookAt( mira );

		const dia = suave( Math.min( p * 1.15, 1 ) );
		U.uSolDir.value.set( 0.15, mezcla( -0.07, 0.24, dia ), -1 ).normalize();
		U.uNiebla.value.copy( pal.nieblaIni ).lerp( pal.nieblaFin, dia );
		cenit.copy( pal.cenitIni ).lerp( pal.cenitFin, dia );
		U.uDensidad.value = mezcla( 0.08, 0.011, dia );
		U.uLuz.value = mezcla( 0.2, 1, dia );
		cielo.material.uniforms.uSol.value = mezcla( 0.1, 1, dia );
		cielo.position.copy( camara.position );
		brumas.forEach( ( b ) => {
			b.material.uniforms.uT.value = t;
			// Cada banco se disipa cuando la cámara pasa cerca
			b.material.uniforms.uOpacidad.value = Math.pow( 1 - dia, 1.3 ) * ( 0.55 + 0.45 * ( 1 - escalon( b.userData.i - 0.15, b.userData.i + 0.1, p ) ) );
			b.lookAt( camara.position.x, b.position.y, camara.position.z );
		} );
		renderer.render( escena, camara );
	}

	// Dibuja solo cuando hace falta: al moverse, o la niebla flotando lento (menos seguido en el celular).
	let ultimo = -1;
	let ultimoDibujo = 0;
	renderer.setAnimationLoop( ( ahora ) => {
		if ( ! visible || document.hidden ) return;
		const moviendo = actual !== progreso || ultimo !== progreso;
		const espera = movil ? 1000 / 12 : 1000 / 30;
		if ( ! moviendo && ahora - ultimoDibujo < espera ) return;
		ultimo = progreso;
		ultimoDibujo = ahora;
		dibujar( ahora / 1000 );
	} );

	return {
		setProgreso( p ) {
			progreso = Math.min( Math.max( p, 0 ), 1 );
		},
		saltar( p ) {
			progreso = actual = Math.min( Math.max( p, 0 ), 1 );
		},
	};
}
