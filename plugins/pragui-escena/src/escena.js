/**
 * Pragui · Escena 3D del local.
 * Monta la escena en cada .pragui-escena de la página (configuración en data-config).
 * También exporta montar() para la vista previa dentro del editor de WordPress.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { construirLocal, completarLocal, texPizarra, texLetrero, texCielo, texCalle } from './local.js';

const suave = ( t ) => t * t * ( 3 - 2 * t );

export function montar( raiz, opciones = {} ) {
	const cfg = opciones.config || JSON.parse( raiz.dataset.config || '{}' );
	const L = completarLocal( cfg.local );
	const lienzoEl = raiz.querySelector( '.pragui-escena__lienzo' );
	const doc = raiz.ownerDocument;
	const win = doc.defaultView || window;
	const reducir = win.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	const editor = !! opciones.editor;

	let renderer;
	try {
		renderer = new THREE.WebGLRenderer( { antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' } );
	} catch ( e ) {
		raiz.classList.add( 'sin-webgl' );
		return () => {};
	}
	const movil = win.matchMedia( '(max-width: 700px)' ).matches;
	renderer.setPixelRatio( Math.min( win.devicePixelRatio, movil ? 1.5 : 1.75 ) );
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

	const { anim, lugares, W, D, escala } = construirLocal( escena, L );

	const camara = new THREE.PerspectiveCamera( 32, 1, 0.1, 150 );
	const CAM_INICIO = new THREE.Vector3( 8.6, 6.4, 9.4 ).multiplyScalar( escala );
	const MIRA_INICIO = new THREE.Vector3( -0.3, 1.1, -0.4 ).multiplyScalar( escala );
	camara.position.copy( reducir || editor ? CAM_INICIO : CAM_INICIO.clone().multiplyScalar( 1.6 ) );

	/* luces generales */
	const hemi = new THREE.HemisphereLight( 0xfff4e0, 0x5a4030, 0.6 );
	escena.add( hemi );
	const sol = new THREE.DirectionalLight( 0xfff0d6, 2.2 );
	sol.position.set( -9 * escala, 7, 2 );
	sol.castShadow = true;
	sol.shadow.mapSize.set( movil ? 1024 : 2048, movil ? 1024 : 2048 );
	const sc = Math.max( W, D ) * 0.8;
	Object.assign( sol.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc } );
	sol.shadow.bias = -0.0005;
	sol.shadow.normalBias = 0.02;
	escena.add( sol, sol.target );
	const relleno = new THREE.DirectionalLight( 0xdde6ff, 0.5 );
	relleno.position.set( 6, 5, 8 );
	escena.add( relleno );

	/* día y noche */
	const texturasFondo = anim.exteriorTren ? { dia: texCielo( false ), noche: texCielo( true ) } : { dia: texCalle( false ), noche: texCalle( true ) };
	let noche = esNoche( cfg );
	const botonHora = raiz.querySelector( '.pragui-escena__hora' );
	function aplicarHora() {
		for ( const m of anim.exterior ) {
			if ( anim.exteriorFoto ) m.color.set( noche ? 0x4a5070 : 0xffffff );
			else m.map = noche ? texturasFondo.noche : texturasFondo.dia;
			m.needsUpdate = true;
		}
		escena.background = new THREE.Color( noche ? 0x0d1020 : 0xe9e3d7 );
		hemi.intensity = noche ? 0.05 : 0.6;
		escena.environmentIntensity = noche ? 0.06 : 0.35;
		sol.intensity = noche ? 0.12 : 2.2;
		sol.color.set( noche ? 0x8aa0ff : 0xfff0d6 );
		relleno.intensity = noche ? 0.04 : 0.5;
		anim.luces.forEach( ( l ) => ( l.luz.intensity = noche ? l.noche : l.dia ) );
		anim.lamparas.forEach( ( l ) => ( l.userData.foco.material.emissiveIntensity = noche ? 4 : 1.2 ) );
		if ( anim.ventanasTren ) anim.ventanasTren.emissiveIntensity = noche ? 1.4 : 0;
		renderer.toneMappingExposure = noche ? 1.25 : 1.05;
		raiz.classList.toggle( 'es-noche', noche );
		if ( botonHora ) {
			botonHora.textContent = noche ? 'Ver de día' : 'Ver de noche';
			botonHora.setAttribute( 'aria-pressed', String( noche ) );
		}
	}
	aplicarHora();
	const alCambiarHora = () => {
		noche = ! noche;
		aplicarHora();
	};
	botonHora?.addEventListener( 'click', alCambiarHora );

	/* controles */
	const controles = new OrbitControls( camara, renderer.domElement );
	controles.target.copy( MIRA_INICIO );
	controles.enableDamping = true;
	controles.dampingFactor = 0.08;
	controles.enablePan = false;
	controles.minDistance = 4 * escala;
	controles.maxDistance = 17 * escala;
	controles.minPolarAngle = 0.55;
	controles.maxPolarAngle = 1.38;
	controles.minAzimuthAngle = -0.25;
	controles.maxAzimuthAngle = 1.35;
	controles.enableZoom = ! movil;
	controles.addEventListener( 'start', () => ( vuelo = null ) );

	/* pizarra y letrero (cuando cargan las tipografías) */
	const lineas = Array.isArray( cfg.pizarra ) && cfg.pizarra.length ? cfg.pizarra : [ [ 'Espresso', '$2.200' ], [ 'Capuchino', '$3.300' ], [ 'Latte', '$3.500' ], [ 'Croissant', '$2.400' ] ];
	const pintarCarteles = () => {
		if ( anim.pizarra ) {
			anim.pizarra.material.map = texPizarra( lineas, cfg.tituloPizarra || 'Hoy en la barra' );
			anim.pizarra.material.needsUpdate = true;
		}
		if ( anim.letrero && ! anim.letrero.conLogo ) {
			anim.letrero.mat.map = texLetrero( cfg.nombre || 'Café Andén', L.letrero.fondo, contraste( L.letrero.fondo, L.letrero.texto ) );
			anim.letrero.mat.needsUpdate = true;
		}
	};
	pintarCarteles();
	( doc.fonts?.ready || Promise.resolve() ).then( pintarCarteles );

	/* puntos interactivos */
	const capaPuntos = raiz.querySelector( '.pragui-escena__puntos' );
	const panel = raiz.querySelector( '.pragui-escena__panel' );
	capaPuntos.innerHTML = '';
	const puntos = ( cfg.puntos || [] ).filter( ( p ) => lugares[ p.lugar ] ).map( ( p, i ) => {
		const b = doc.createElement( 'button' );
		b.type = 'button';
		b.className = 'pragui-escena__punto';
		b.innerHTML = '<span class="pragui-escena__pulso" aria-hidden="true"></span><span class="pragui-escena__etiqueta"></span>';
		b.querySelector( '.pragui-escena__etiqueta' ).textContent = p.etiqueta;
		b.setAttribute( 'aria-label', p.etiqueta );
		b.style.animationDelay = `${ 1.2 + i * 0.15 }s`;
		b.addEventListener( 'click', () => enfocar( p ) );
		capaPuntos.appendChild( b );
		return { def: p, el: b, pos: lugares[ p.lugar ].pos.clone() };
	} );

	let vuelo = null;
	function volarA( cam, mira, dur = 1.1 ) {
		vuelo = { dur: reducir ? 0.001 : dur, c0: camara.position.clone(), m0: controles.target.clone(), c1: cam.clone(), m1: mira.clone() };
	}
	function camaraPara( lugar ) {
		const l = lugares[ lugar ];
		const dist = lugar === 'mesa' ? 3.6 : 3.1;
		const cam = l.pos.clone().addScaledVector( l.normal, dist ).add( new THREE.Vector3( 0.6, 0.35, 0.6 ) );
		return { cam, mira: l.pos.clone().add( new THREE.Vector3( 0, -0.1, 0 ) ) };
	}
	function enfocar( p ) {
		const { cam, mira } = camaraPara( p.lugar );
		volarA( cam, mira );
		panel.querySelector( 'h3' ).textContent = p.titulo || p.etiqueta;
		panel.querySelector( 'p' ).textContent = p.texto || '';
		const a = panel.querySelector( 'a' );
		a.hidden = ! p.enlace;
		if ( p.enlace ) {
			a.href = p.enlace;
			a.textContent = p.boton || 'Ver más';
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
	const cerrar = panel.querySelector( '.pragui-escena__cerrar' );
	cerrar.addEventListener( 'click', cerrarPanel );
	const alTecla = ( e ) => {
		if ( e.key === 'Escape' && ! panel.hidden ) cerrarPanel();
	};
	raiz.addEventListener( 'keydown', alTecla );

	/* tamaño */
	function ajustar() {
		const w = lienzoEl.clientWidth || 1;
		const h = lienzoEl.clientHeight || 1;
		renderer.setSize( w, h, false );
		camara.aspect = w / h;
		camara.fov = w / h < 0.9 ? 54 : w / h < 1.3 ? 40 : 32;
		if ( w / h > 1.3 ) {
			const lado = raiz.classList.contains( 'con-panel' ) ? 0.2 : -0.17;
			camara.setViewOffset( w, h, w * lado, h * 0.02, w, h );
		} else {
			camara.clearViewOffset();
		}
		camara.updateProjectionMatrix();
	}
	const ro = new win.ResizeObserver( ajustar );
	ro.observe( lienzoEl );
	ajustar();

	/* animación */
	const reloj3 = new THREE.Clock();
	let visible = true;
	let io = null;
	if ( ! editor ) {
		io = new win.IntersectionObserver( ( [ e ] ) => ( visible = e.isIntersecting ) );
		io.observe( raiz );
	}
	let ultimoTren = -8;
	let intro = reducir || editor ? null : true;
	const v = new THREE.Vector3();
	const wp = new THREE.Vector3();

	renderer.setAnimationLoop( () => {
		if ( ! visible || doc.hidden ) return;
		reloj3.getDelta();
		const t = reloj3.elapsedTime;

		if ( intro ) {
			const k = suave( Math.min( t / 2.4, 1 ) );
			camara.position.copy( CAM_INICIO.clone().multiplyScalar( 1.6 - 0.6 * k ) );
			if ( t >= 2.4 ) intro = null;
		}
		if ( vuelo ) {
			vuelo.inicio = vuelo.inicio ?? t;
			const k = suave( Math.min( ( t - vuelo.inicio ) / vuelo.dur, 1 ) );
			camara.position.lerpVectors( vuelo.c0, vuelo.c1, k );
			controles.target.lerpVectors( vuelo.m0, vuelo.m1, k );
			if ( k >= 1 ) vuelo = null;
		}
		controles.update();

		if ( ! reducir ) {
			if ( anim.tren ) {
				const fase = t - ultimoTren;
				if ( fase > 16 ) ultimoTren = t;
				anim.tren.position.z = -30 + Math.min( fase / 5, 1.5 ) * 40;
			}
			for ( const s of anim.vapor ) {
				const f = ( t * 0.35 + s.userData.fase ) % 1;
				s.userData.obj.getWorldPosition( wp );
				s.position.copy( wp ).add( s.userData.off );
				s.position.y += f * 0.55;
				s.position.x += Math.sin( t * 1.3 + s.userData.fase * 6 ) * 0.04 * f;
				s.scale.setScalar( 0.1 + f * 0.3 );
				s.material.opacity = Math.sin( f * Math.PI ) * ( noche ? 0.5 : 0.7 );
			}
		}
		if ( anim.reloj ) {
			const ahora = new Date();
			const seg = ahora.getSeconds() + ahora.getMilliseconds() / 1000;
			const min = ahora.getMinutes() + seg / 60;
			anim.reloj.userData.seg.rotation.z = -( seg / 60 ) * Math.PI * 2;
			anim.reloj.userData.min.rotation.z = -( min / 60 ) * Math.PI * 2;
			anim.reloj.userData.hora.rotation.z = -( ( ( ahora.getHours() % 12 ) + min / 60 ) / 12 ) * Math.PI * 2;
		}

		renderer.render( escena, camara );

		const w = lienzoEl.clientWidth;
		const h = lienzoEl.clientHeight;
		for ( const p of puntos ) {
			v.copy( p.pos ).project( camara );
			const x = Math.round( ( ( v.x + 1 ) / 2 ) * w );
			const y = Math.round( ( ( 1 - v.y ) / 2 ) * h );
			if ( p.x !== x || p.y !== y ) {
				p.x = x;
				p.y = y;
				// left/top (no transform): así el efecto de crecer al presionar no desplaza la marca.
				p.el.style.left = `${ x }px`;
				p.el.style.top = `${ y }px`;
			}
			p.el.classList.toggle( 'oculto', v.z > 1 || raiz.classList.contains( 'con-panel' ) );
		}
	} );

	raiz.classList.add( 'lista' );

	// Desmontar (lo usa el editor para volver a armar la escena al cambiar opciones).
	return () => {
		renderer.setAnimationLoop( null );
		ro.disconnect();
		io?.disconnect();
		controles.dispose();
		botonHora?.removeEventListener( 'click', alCambiarHora );
		cerrar.removeEventListener( 'click', cerrarPanel );
		raiz.removeEventListener( 'keydown', alTecla );
		capaPuntos.innerHTML = '';
		escena.traverse( ( o ) => {
			o.geometry?.dispose();
			const mats = Array.isArray( o.material ) ? o.material : o.material ? [ o.material ] : [];
			mats.forEach( ( m ) => {
				m.map?.dispose();
				m.dispose();
			} );
		} );
		pmrem.dispose();
		renderer.dispose();
		renderer.domElement.remove();
		raiz.classList.remove( 'lista', 'con-panel' );
	};
}

// Si las letras casi no se distinguen del fondo, usa negro o crema según convenga.
function contraste( fondo, texto ) {
	const lum = ( h ) => new THREE.Color( h ).getHSL( {} ).l;
	return Math.abs( lum( fondo ) - lum( texto ) ) > 0.3 ? texto : lum( fondo ) > 0.5 ? '#1d1d1f' : '#f3ecd9';
}

function esNoche( cfg ) {
	if ( cfg.modo === 'dia' ) return false;
	if ( cfg.modo === 'noche' ) return true;
	const h = new Date().getHours() + new Date().getMinutes() / 60;
	return h < 7.5 || h >= 19.5;
}

// En el sitio publicado se monta solo; en el editor lo monta el bloque.
if ( ! window.praguiEscenaEditor ) {
	document.querySelectorAll( '.pragui-escena' ).forEach( ( el ) => {
		try {
			montar( el );
		} catch ( e ) {
			el.classList.add( 'sin-webgl' );
			console.error( e ); // eslint-disable-line no-console
		}
	} );
}
