/**
 * Pragui · Vitrina de productos.
 * Activa cada hero al entrar en pantalla, carga el visor 3D solo cuando hace falta,
 * cambia color (fondo, foto o variante del modelo), talla, y agrega al carrito.
 */

const reducir = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
let cargaVisor = null;

function cargarVisor( url ) {
	if ( ! cargaVisor ) cargaVisor = import( url ).catch( () => null );
	return cargaVisor;
}

function montarVitrina( raiz ) {
	const cfg = JSON.parse( raiz.dataset.config || '{}' );
	const heroes = [ ...raiz.querySelectorAll( '.vitrina-hero' ) ];
	const enlacesNav = [ ...raiz.querySelectorAll( '.pragui-vitrina__nav a' ) ];
	document.documentElement.classList.add( 'con-vitrina' );

	const estados = heroes.map( ( hero ) => prepararHero( hero, cfg ) );

	// Activación al entrar en pantalla + carga anticipada del siguiente modelo.
	const visibles = new IntersectionObserver(
		( entradas ) => {
			entradas.forEach( ( e ) => {
				const i = heroes.indexOf( e.target );
				if ( e.isIntersecting ) {
					e.target.classList.add( 'activo' );
					estados[ i ].mostrar3D();
					if ( estados[ i + 1 ] ) estados[ i + 1 ].mostrar3D();
					enlacesNav.forEach( ( a, k ) => a.toggleAttribute( 'aria-current', k === i ) );
					raiz.style.setProperty( '--nav-texto', getComputedStyle( e.target ).getPropertyValue( '--texto' ) );
				}
			} );
		},
		{ threshold: 0.45 }
	);
	heroes.forEach( ( h ) => visibles.observe( h ) );

	// La navegación lateral solo aparece mientras la vitrina está en pantalla.
	new IntersectionObserver( ( [ e ] ) => raiz.classList.toggle( 'en-pantalla', e.isIntersecting ), { threshold: 0.15 } ).observe( raiz );

	// Pausar la rotación de los modelos que no se ven (ahorra batería).
	const enPantalla = new IntersectionObserver( ( entradas ) => {
		entradas.forEach( ( e ) => estados[ heroes.indexOf( e.target ) ].pausar( ! e.isIntersecting ) );
	} );
	heroes.forEach( ( h ) => enPantalla.observe( h ) );
}

function prepararHero( hero, cfg ) {
	const d = JSON.parse( hero.dataset.producto );
	const caja = hero.querySelector( '.vitrina-hero__modelo' );
	const foto = hero.querySelector( '.vitrina-hero__foto' );
	const elegido = hero.querySelector( '.vitrina-hero__elegido' );
	const botonesColor = [ ...hero.querySelectorAll( '.vitrina-hero__color' ) ];
	const botonesTalla = [ ...hero.querySelectorAll( '.vitrina-hero__talla' ) ];
	const agregar = hero.querySelector( '.vitrina-hero__agregar' );
	const aviso = hero.querySelector( '.vitrina-hero__aviso' );
	const wa = hero.querySelector( '.vitrina-hero__wa' );
	let color = 0;
	let talla = d.tallas.length === 1 ? d.tallas[ 0 ] : '';
	let visor = null;

	function hayStock( c, t ) {
		if ( d.simple ) return d.hay;
		const v = d.variantes[ `${ d.colores[ c ].nombre }|${ t }` ];
		return !! ( v && v.hay );
	}

	function actualizarTallas() {
		botonesTalla.forEach( ( b ) => {
			const ok = hayStock( color, b.dataset.talla );
			b.disabled = ! ok;
			b.title = ok ? '' : 'Sin stock en este color';
			if ( ! ok && b.dataset.talla === talla ) {
				talla = '';
				b.setAttribute( 'aria-pressed', 'false' );
			}
		} );
	}

	function actualizarWa() {
		if ( ! wa || ! cfg.wa ) return;
		const extra = [ d.colores[ color ].nombre, talla ].filter( Boolean ).join( ', ' );
		const texto = `Hola, quiero consultar por: ${ d.nombre }${ extra ? ` (${ extra })` : '' } ${ d.enlace }`;
		wa.href = `https://wa.me/${ cfg.wa }?text=${ encodeURIComponent( texto ) }`;
	}

	function elegirColor( k ) {
		color = k;
		const c = d.colores[ k ];
		hero.style.setProperty( '--fondo', c.fondo );
		hero.style.setProperty( '--texto', c.texto );
		botonesColor.forEach( ( b, i ) => b.setAttribute( 'aria-pressed', String( i === k ) ) );
		if ( elegido ) elegido.textContent = c.nombre;
		if ( visor && c.variante ) {
			visor.variantName = c.variante;
		} else if ( foto && c.foto && foto.src !== c.foto ) {
			foto.classList.add( 'cambiando' );
			const nueva = new Image();
			nueva.onload = () => {
				foto.src = c.foto;
				foto.alt = `${ d.nombre }, ${ c.nombre.toLowerCase() }`;
				foto.classList.remove( 'cambiando' );
			};
			nueva.src = c.foto;
		}
		actualizarTallas();
		actualizarWa();
		aviso.textContent = '';
	}

	botonesColor.forEach( ( b, i ) => b.addEventListener( 'click', () => elegirColor( i ) ) );
	botonesTalla.forEach( ( b ) =>
		b.addEventListener( 'click', () => {
			talla = b.dataset.talla;
			botonesTalla.forEach( ( x ) => x.setAttribute( 'aria-pressed', String( x === b ) ) );
			aviso.textContent = '';
			actualizarWa();
		} )
	);

	agregar?.addEventListener( 'click', async () => {
		let id = d.id;
		if ( ! d.simple ) {
			if ( d.tallas.length > 1 && ! talla ) {
				aviso.textContent = 'Elige tu talla.';
				hero.querySelector( '.vitrina-hero__tallas' )?.classList.add( 'llamar' );
				setTimeout( () => hero.querySelector( '.vitrina-hero__tallas' )?.classList.remove( 'llamar' ), 700 );
				return;
			}
			const v = d.variantes[ `${ d.colores[ color ].nombre }|${ talla }` ];
			if ( ! v || ! v.hay ) {
				aviso.textContent = 'Esa combinación está agotada.';
				return;
			}
			id = v.id;
		}
		agregar.disabled = true;
		agregar.classList.add( 'cargando' );
		try {
			const r = await fetch( cfg.api, {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'Content-Type': 'application/json', Nonce: cfg.nonce },
				body: JSON.stringify( { id, quantity: 1 } ),
			} );
			if ( ! r.ok ) throw new Error( String( r.status ) );
			document.body.dispatchEvent( new Event( 'wc-blocks_added_to_cart', { bubbles: true } ) );
			aviso.innerHTML = '';
			aviso.append( 'Agregado al carrito. ' );
			const a = document.createElement( 'a' );
			a.href = cfg.carrito;
			a.textContent = 'Ver carrito';
			aviso.append( a );
			agregar.classList.add( 'listo' );
			setTimeout( () => agregar.classList.remove( 'listo' ), 1600 );
		} catch ( e ) {
			aviso.textContent = 'No se pudo agregar. Intenta de nuevo o pregúntanos por WhatsApp.';
		} finally {
			agregar.disabled = false;
			agregar.classList.remove( 'cargando' );
		}
	} );

	actualizarTallas();
	actualizarWa();

	return {
		async mostrar3D() {
			if ( visor || ! d.glb || hero.dataset.cargando ) return;
			hero.dataset.cargando = '1';
			const ok = await cargarVisor( cfg.modelViewer );
			if ( ! ok || ! customElements.get( 'model-viewer' ) ) return;
			const mv = document.createElement( 'model-viewer' );
			mv.setAttribute( 'src', d.glb );
			mv.setAttribute( 'alt', `${ d.nombre } en 3D` );
			mv.setAttribute( 'camera-controls', '' );
			mv.setAttribute( 'disable-zoom', '' );
			mv.setAttribute( 'disable-pan', '' );
			mv.setAttribute( 'touch-action', 'pan-y' );
			mv.setAttribute( 'interaction-prompt', 'none' );
			mv.setAttribute( 'shadow-intensity', '1' );
			mv.setAttribute( 'shadow-softness', '0.8' );
			mv.setAttribute( 'exposure', '1.05' );
			mv.setAttribute( 'environment-image', 'neutral' );
			mv.setAttribute( 'camera-orbit', '30deg 75deg 105%' );
			mv.setAttribute( 'ar', '' );
			mv.setAttribute( 'ar-modes', 'webxr scene-viewer quick-look' );
			if ( ! reducir ) {
				mv.setAttribute( 'auto-rotate', '' );
				mv.setAttribute( 'rotation-per-second', '18deg' );
				mv.setAttribute( 'auto-rotate-delay', '1500' );
			}
			const boton = document.createElement( 'button' );
			boton.slot = 'ar-button';
			boton.className = 'vitrina-hero__ar';
			boton.textContent = 'Verlo en tu espacio';
			mv.append( boton );
			mv.addEventListener(
				'load',
				() => {
					const c = d.colores[ color ];
					if ( c.variante ) mv.variantName = c.variante;
					hero.classList.add( 'con-3d' );
				},
				{ once: true }
			);
			caja.append( mv );
			visor = mv;
		},
		pausar( si ) {
			if ( ! visor ) return;
			if ( si ) visor.removeAttribute( 'auto-rotate' );
			else if ( ! reducir ) visor.setAttribute( 'auto-rotate', '' );
		},
	};
}

document.querySelectorAll( '.pragui-vitrina' ).forEach( montarVitrina );
