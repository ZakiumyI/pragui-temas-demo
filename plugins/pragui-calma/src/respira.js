/* "Respira conmigo": una burbuja 3D que respira y guía una respiración de un minuto. */
import * as THREE from 'three';
import { RUIDO, colorTema, reducirMovimiento, hayWebGL } from './glsl.js';

const RITMOS = {
	'4-4-6': [ [ 'Inhala', 4, 0, 1 ], [ 'Sostén', 4, 1, 1 ], [ 'Exhala', 6, 1, 0 ] ],
	'4-7-8': [ [ 'Inhala', 4, 0, 1 ], [ 'Sostén', 7, 1, 1 ], [ 'Exhala', 8, 1, 0 ] ],
	caja: [ [ 'Inhala', 4, 0, 1 ], [ 'Sostén', 4, 1, 1 ], [ 'Exhala', 4, 1, 0 ], [ 'Sostén', 4, 0, 0 ] ],
};

const VERT = /* glsl */ `
uniform float uT, uRespira, uAmp;
varying vec3 vN, vVista;
varying float vD;
${ RUIDO }
float relieve(vec3 n){
	return snoise(n*0.85 + vec3(0.0, 0.0, uT*0.14))*uAmp + snoise(n*1.7 - vec3(uT*0.08))*uAmp*0.22;
}
vec3 forma(vec3 n){ return n*(1.0 + relieve(n)); }
void main(){
	vec3 n = normalize(position);
	vec3 t = normalize(abs(n.y) > 0.99 ? cross(n, vec3(1.0,0.0,0.0)) : cross(n, vec3(0.0,1.0,0.0)));
	vec3 b = cross(n, t);
	float e = 0.012;
	vec3 p0 = forma(n);
	vec3 p1 = forma(normalize(n + t*e));
	vec3 p2 = forma(normalize(n + b*e));
	vec3 nn = normalize(cross(p1 - p0, p2 - p0));
	if (dot(nn, n) < 0.0) nn = -nn;
	p0 *= 0.7 + uRespira*0.24;
	vD = relieve(n);
	vN = normalize(normalMatrix*nn);
	vec4 mv = modelViewMatrix*vec4(p0, 1.0);
	vVista = -mv.xyz;
	gl_Position = projectionMatrix*mv;
}`;

const FRAG = /* glsl */ `
uniform vec3 uLuz, uSombra, uBorde, uBrillo;
varying vec3 vN, vVista;
varying float vD;
void main(){
	vec3 N = normalize(vN);
	vec3 V = normalize(vVista);
	vec3 L = normalize(vec3(-0.5, 0.7, 0.55));
	float dif = dot(N, L)*0.5 + 0.5;
	float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
	vec3 col = mix(uSombra, uLuz, smoothstep(0.25, 1.05, dif + vD*0.6));
	col = mix(col, uBorde, fres*0.7);
	col += uBrillo*pow(max(dot(reflect(-L, N), V), 0.0), 18.0)*0.22;
	gl_FragColor = vec4(col, 1.0);
	#include <colorspace_fragment>
}`;

const suave = ( x ) => 0.5 - 0.5 * Math.cos( Math.PI * Math.min( Math.max( x, 0 ), 1 ) );

export function montarRespira( raiz ) {
	const cfg = JSON.parse( raiz.dataset.config || '{}' );
	const fases = RITMOS[ cfg.ritmo ] || RITMOS[ '4-4-6' ];
	const ciclos = Math.max( 1, Math.min( 10, cfg.ciclos || 4 ) );
	const total = fases.reduce( ( s, f ) => s + f[ 1 ], 0 ) * ciclos;
	const $ = ( s ) => raiz.querySelector( s );
	const escenario = $( '.pragui-respira__escena' );
	const lienzo = $( '.pragui-respira__lienzo' );
	const circulo = $( '.pragui-respira__circulo' );
	const boton = $( '.pragui-respira__empezar' );
	const textoFase = $( '.pragui-respira__fase' );
	const textoCuenta = $( '.pragui-respira__cuenta' );
	const anillo = $( '.pragui-respira__anillo circle:last-child' );
	const final = $( '.pragui-respira__final' );
	const textoBoton = boton.textContent;
	const quieto = reducirMovimiento();

	/* ---------- Guía (funciona con o sin 3D) ---------- */
	let guia = null; // { inicio }
	let respira = 0.4;
	let faseActual = '';

	function estadoGuia( ahora ) {
		const t = ( ahora - guia.inicio ) / 1000;
		if ( t >= total ) return null;
		let r = t % ( total / ciclos );
		for ( const [ nombre, dur, de, a ] of fases ) {
			if ( r < dur ) return { nombre, falta: Math.ceil( dur - r ), v: de + ( a - de ) * suave( r / dur ), t };
			r -= dur;
		}
		return null;
	}

	function empezar() {
		final.hidden = true;
		raiz.classList.add( 'guiando' );
		boton.textContent = 'Terminar';
		boton.setAttribute( 'aria-pressed', 'true' );
		guia = { inicio: performance.now() };
		faseActual = '';
		pedirCuadro();
	}
	function terminar( completa ) {
		guia = null;
		raiz.classList.remove( 'guiando' );
		boton.textContent = completa ? 'Otra vez' : textoBoton;
		boton.setAttribute( 'aria-pressed', 'false' );
		textoFase.textContent = '';
		textoCuenta.textContent = '';
		anillo.style.strokeDashoffset = '1';
		if ( completa ) final.hidden = false;
	}
	boton.addEventListener( 'click', () => ( guia ? terminar( false ) : empezar() ) );

	function actualizarGuia( ahora ) {
		if ( ! guia ) {
			respira = quieto ? 0.45 : 0.42 + 0.1 * Math.sin( ( ahora / 1000 ) * ( ( 2 * Math.PI ) / 9 ) );
			return;
		}
		const e = estadoGuia( ahora );
		if ( ! e ) {
			respira += ( 0.42 - respira ) * 0.1;
			terminar( true );
			return;
		}
		respira = e.v;
		if ( e.nombre !== faseActual ) {
			faseActual = e.nombre;
			textoFase.textContent = e.nombre;
		}
		textoCuenta.textContent = String( e.falta );
		anillo.style.strokeDashoffset = String( 1 - e.t / total );
	}

	/* ---------- 3D ---------- */
	let renderer = null;
	let material, malla, camara, escena;
	const movil = window.matchMedia( '(max-width: 781px)' ).matches;
	if ( hayWebGL() ) {
		try {
			renderer = new THREE.WebGLRenderer( { antialias: true, alpha: true } );
		} catch ( e ) {
			renderer = null;
		}
	}
	if ( renderer ) {
		renderer.setPixelRatio( Math.min( window.devicePixelRatio, movil ? 1.5 : 2 ) );
		renderer.setClearColor( 0x000000, 0 );
		lienzo.appendChild( renderer.domElement );
		escena = new THREE.Scene();
		camara = new THREE.PerspectiveCamera( 32, 1, 0.1, 20 );
		camara.position.set( 0, 0, 4.0 );
		const acento = new THREE.Color( colorTema( raiz, 'acento', '#3d5a4c' ) );
		const base = new THREE.Color( colorTema( raiz, 'base', '#f3f4ef' ) );
		const destaque = new THREE.Color( colorTema( raiz, 'destaque', '#8a6a2f' ) );
		material = new THREE.ShaderMaterial( {
			vertexShader: VERT,
			fragmentShader: FRAG,
			uniforms: {
				uT: { value: 0 },
				uRespira: { value: 0.4 },
				uAmp: { value: quieto ? 0.04 : 0.1 },
				uLuz: { value: acento.clone().lerp( base, 0.5 ) },
				uSombra: { value: acento.clone() },
				uBorde: { value: acento.clone().lerp( base, 0.85 ) },
				uBrillo: { value: destaque.clone().lerp( base, 0.6 ) },
			},
		} );
		malla = new THREE.Mesh( new THREE.IcosahedronGeometry( 1, movil ? 40 : 72 ), material );
		escena.add( malla );
		raiz.classList.add( 'con-3d' );
	} else {
		raiz.classList.add( 'sin-3d' );
	}

	function ajustar() {
		if ( ! renderer ) return;
		const w = lienzo.clientWidth || 1;
		const h = lienzo.clientHeight || 1;
		renderer.setSize( w, h, false );
		camara.aspect = w / h;
		camara.updateProjectionMatrix();
	}
	new ResizeObserver( ajustar ).observe( lienzo );
	ajustar();

	// La burbuja mira levemente hacia el puntero.
	const mira = { x: 0, y: 0 };
	if ( ! quieto ) {
		escenario.addEventListener( 'pointermove', ( e ) => {
			const r = escenario.getBoundingClientRect();
			mira.x = ( ( e.clientX - r.left ) / r.width - 0.5 ) * 0.5;
			mira.y = ( ( e.clientY - r.top ) / r.height - 0.5 ) * 0.4;
		} );
		escenario.addEventListener( 'pointerleave', () => ( mira.x = mira.y = 0 ) );
	}

	let visible = true;
	new IntersectionObserver( ( [ e ] ) => {
		visible = e.isIntersecting;
		if ( visible ) pedirCuadro();
	} ).observe( raiz );

	let pedido = false;
	function pedirCuadro() {
		if ( pedido ) return;
		pedido = true;
		requestAnimationFrame( cuadro );
	}
	function cuadro( ahora ) {
		pedido = false;
		actualizarGuia( ahora );
		if ( renderer ) {
			material.uniforms.uT.value = quieto ? 0 : ahora / 1000;
			material.uniforms.uRespira.value = respira;
			malla.rotation.y += ( mira.x - malla.rotation.y ) * 0.04;
			malla.rotation.x += ( mira.y - malla.rotation.x ) * 0.04;
			renderer.render( escena, camara );
		} else {
			circulo.style.transform = `scale(${ 0.72 + respira * 0.32 })`;
		}
		// Sin movimiento reducido se anima siempre; con él, solo mientras guía.
		if ( visible && ( ! quieto || guia ) && ! document.hidden ) pedirCuadro();
	}
	document.addEventListener( 'visibilitychange', () => ! document.hidden && pedirCuadro() );
	pedirCuadro();
	raiz.classList.add( 'lista' );
}
