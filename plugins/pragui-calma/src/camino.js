/* "Camino": un paisaje con niebla que se despeja y amanece a medida que la persona baja por los pasos. */
import * as THREE from 'three';
import { RUIDO, colorTema, reducirMovimiento, hayWebGL } from './glsl.js';

const TERRENO_VERT = /* glsl */ `
varying vec3 vMundo;
varying vec3 vNormal;
${ RUIDO }
float altura(vec2 p){
	float cerros = fbm(vec3(p*0.028, 0.0))*11.0 + fbm(vec3(p*0.09, 3.1))*1.6;
	float valle = smoothstep(2.5, 16.0, abs(p.x - sin(p.y*0.045)*5.0));
	return cerros*mix(0.12, 1.0, valle) + valle*3.5 - 2.0;
}
void main(){
	vec3 p = (modelMatrix*vec4(position, 1.0)).xyz;
	float e = 0.6;
	float h = altura(p.xz);
	float hx = altura(p.xz + vec2(e, 0.0));
	float hz = altura(p.xz + vec2(0.0, e));
	vNormal = normalize(vec3(h - hx, e, h - hz));
	p.y = h;
	vMundo = p;
	gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0);
}`;

const TERRENO_FRAG = /* glsl */ `
uniform vec3 uBajo, uAlto, uSendero, uNiebla, uSolDir, uSolColor, uCamara;
uniform float uDensidad, uLuz;
varying vec3 vMundo;
varying vec3 vNormal;
void main(){
	vec3 N = normalize(vNormal);
	float dif = max(dot(N, normalize(uSolDir)), 0.0);
	vec3 col = mix(uBajo, uAlto, smoothstep(-1.0, 8.0, vMundo.y));
	float sendero = 1.0 - smoothstep(0.6, 1.6, abs(vMundo.x - sin(vMundo.z*0.045)*5.0));
	col = mix(col, uSendero, sendero*0.65);
	col *= 0.62 + dif*0.75*uLuz;
	col = mix(col, col*uSolColor*1.25, pow(dif, 3.0)*0.35*uLuz);
	float d = length(vMundo - uCamara);
	float niebla = 1.0 - exp(-pow(d*uDensidad, 1.6));
	niebla = max(niebla, (1.0 - smoothstep(-1.5, 4.0, vMundo.y))*uDensidad*7.0);
	gl_FragColor = vec4(mix(col, uNiebla, clamp(niebla, 0.0, 1.0)), 1.0);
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

export function montarCamino( raiz ) {
	if ( reducirMovimiento() || ! hayWebGL() ) return; // queda la versión estática (lista de pasos)
	let renderer;
	try {
		renderer = new THREE.WebGLRenderer( { antialias: true } );
	} catch ( e ) {
		return;
	}
	const pasos = [ ...raiz.querySelectorAll( '.pragui-camino__paso' ) ];
	const n = pasos.length;
	const lienzo = raiz.querySelector( '.pragui-camino__lienzo' );
	const movil = window.matchMedia( '(max-width: 781px)' ).matches;
	raiz.style.setProperty( '--tramos', String( n + 1 ) );
	raiz.classList.add( 'activo' );

	renderer.setPixelRatio( Math.min( window.devicePixelRatio, movil ? 1.25 : 1.75 ) );
	lienzo.appendChild( renderer.domElement );
	const escena = new THREE.Scene();
	const camara = new THREE.PerspectiveCamera( 50, 1, 0.1, 600 );

	/* Colores desde la paleta activa */
	const C = ( slug, r ) => new THREE.Color( colorTema( raiz, slug, r ) );
	const base = C( 'base', '#f3f4ef' );
	const acento = C( 'acento', '#3d5a4c' );
	const destaque = C( 'destaque', '#8a6a2f' );
	const apagado = C( 'apagado', '#58635c' );
	const suaveC = C( 'suave', '#e5e9df' );
	const pal = {
		nieblaIni: suaveC.clone().lerp( apagado, 0.38 ),
		nieblaFin: base.clone().lerp( destaque, 0.18 ),
		cenitIni: suaveC.clone().lerp( apagado, 0.5 ),
		cenitFin: base.clone().lerp( acento, 0.3 ).lerp( new THREE.Color( '#9fc3dc' ), 0.35 ),
		sol: base.clone().lerp( destaque, 0.55 ).multiplyScalar( 1.15 ),
	};

	const solDir = new THREE.Vector3();
	const nieblaColor = new THREE.Color();
	const cenit = new THREE.Color();

	const terreno = new THREE.Mesh(
		new THREE.PlaneGeometry( 260, 340, movil ? 110 : 200, movil ? 140 : 260 ).rotateX( -Math.PI / 2 ),
		new THREE.ShaderMaterial( {
			vertexShader: TERRENO_VERT,
			fragmentShader: TERRENO_FRAG,
			uniforms: {
				uBajo: { value: acento.clone().multiplyScalar( 0.9 ) },
				uAlto: { value: acento.clone().lerp( base, 0.4 ) },
				uSendero: { value: base.clone().lerp( destaque, 0.25 ) },
				uNiebla: { value: nieblaColor },
				uSolDir: { value: solDir },
				uSolColor: { value: pal.sol },
				uCamara: { value: camara.position },
				uDensidad: { value: 0.06 },
				uLuz: { value: 0.3 },
			},
		} )
	);
	terreno.position.z = -90;
	escena.add( terreno );

	const cielo = new THREE.Mesh(
		new THREE.SphereGeometry( 500, 32, 16 ),
		new THREE.ShaderMaterial( {
			vertexShader: CIELO_VERT,
			fragmentShader: CIELO_FRAG,
			side: THREE.BackSide,
			depthWrite: false,
			uniforms: { uHorizonte: { value: nieblaColor }, uCenit: { value: cenit }, uSolColor: { value: pal.sol }, uSolDir: { value: solDir }, uSol: { value: 0 } },
		} )
	);
	cielo.renderOrder = -1;
	escena.add( cielo );

	// Bancos de niebla a lo largo del camino
	const brumas = [];
	const BRUMA_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }';
	[ [ -6, 2.5, 10 ], [ 7, 3, -14 ], [ -4, 3.5, -38 ], [ 5, 4, -62 ], [ 0, 5, -95 ] ].forEach( ( [ x, y, z ], i ) => {
		const m = new THREE.Mesh(
			new THREE.PlaneGeometry( 70, 16 ),
			new THREE.ShaderMaterial( {
				vertexShader: BRUMA_VERT,
				fragmentShader: BRUMA_FRAG,
				transparent: true,
				depthWrite: false,
				uniforms: { uColor: { value: nieblaColor }, uT: { value: 0 }, uOpacidad: { value: 1 }, uSemilla: { value: i * 7.3 } },
			} )
		);
		m.position.set( x, y, z );
		escena.add( m );
		brumas.push( m );
	} );

	/* Progreso de scroll */
	let progreso = 0;
	let suavizado = 0;
	function medir() {
		const r = raiz.getBoundingClientRect();
		const recorrido = r.height - window.innerHeight;
		progreso = recorrido > 0 ? Math.min( Math.max( -r.top / recorrido, 0 ), 1 ) : 0;
		const tramo = Math.min( n, Math.floor( progreso * ( n + 1 ) ) );
		raiz.dataset.tramo = String( tramo );
		pasos.forEach( ( p, i ) => p.classList.toggle( 'actual', i === tramo - 1 ) );
	}
	window.addEventListener( 'scroll', medir, { passive: true } );

	function ajustar() {
		const w = lienzo.clientWidth || 1;
		const h = lienzo.clientHeight || 1;
		renderer.setSize( w, h, false );
		camara.aspect = w / h;
		camara.fov = w / h < 0.8 ? 62 : 50;
		camara.updateProjectionMatrix();
	}
	new ResizeObserver( ajustar ).observe( lienzo );
	ajustar();
	medir();

	let visible = false;
	new IntersectionObserver( ( [ e ] ) => ( visible = e.isIntersecting ), { rootMargin: '100px' } ).observe( raiz );

	const mira = new THREE.Vector3();
	renderer.setAnimationLoop( ( ahora ) => {
		if ( ! visible || document.hidden ) return;
		const t = ahora / 1000;
		suavizado += ( progreso - suavizado ) * 0.08;
		const p = suave( suavizado );

		// Avanza por el sendero, sube un poco al final para ver el valle despejado
		const z = mezcla( 34, -58, p );
		const curva = ( zz ) => Math.sin( zz * 0.045 ) * 5;
		camara.position.set( curva( z ), mezcla( 3.2, 7.5, p * p ), z );
		mira.set( curva( z - 25 ), mezcla( 2.2, 3.5, p ), z - 25 );
		camara.lookAt( mira );

		solDir.set( 0.15, mezcla( -0.06, 0.24, p ), -1 ).normalize();
		nieblaColor.copy( pal.nieblaIni ).lerp( pal.nieblaFin, p );
		cenit.copy( pal.cenitIni ).lerp( pal.cenitFin, p );
		const u = terreno.material.uniforms;
		u.uDensidad.value = mezcla( 0.075, 0.011, p );
		u.uLuz.value = mezcla( 0.25, 1.0, p );
		cielo.material.uniforms.uSol.value = mezcla( 0.15, 1.0, p );
		cielo.position.copy( camara.position );
		brumas.forEach( ( b, i ) => {
			b.material.uniforms.uT.value = t;
			b.material.uniforms.uOpacidad.value = Math.pow( 1 - p, 1.4 ) * 0.9 + ( i === brumas.length - 1 ? 0.15 : 0 );
			b.lookAt( camara.position.x, b.position.y, camara.position.z );
		} );
		renderer.render( escena, camara );
	} );
	raiz.classList.add( 'lista' );
}
