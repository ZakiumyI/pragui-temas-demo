/* Agenda de horas: días, horas y envío de la reserva. Sin dependencias. */
( function () {
	const MESES = [ 'ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic' ];
	const DIAS = [ 'dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb' ];

	function iniciar( raiz ) {
		const cfg = JSON.parse( raiz.dataset.config || '{}' );
		const form = raiz.querySelector( '.pragui-agenda__form' );
		if ( ! form ) return;
		const $ = ( s ) => raiz.querySelector( s );
		const cajaDias = $( '.pragui-agenda__dias' );
		const cajaHoras = $( '.pragui-agenda__horas' );
		const mas = $( '.pragui-agenda__mas' );
		const resumen = $( '.pragui-agenda__resumen' );
		const boton = form.querySelector( 'button[type=submit]' );
		const error = $( '.pragui-agenda__error' );
		const modalidad = $( '.pragui-agenda__modalidad' );

		const estado = { servicio: 0, dias: cfg.dias || [], fecha: null, hora: null, cargando: false };
		const servicio = () => cfg.servicios.find( ( s ) => s.id === estado.servicio ) || cfg.servicios[ 0 ];
		// Funciona con enlaces bonitos (/wp-json/...) y sin ellos (?rest_route=...).
		const ruta = ( p, params = {} ) => {
			const u = new URL( cfg.api, location.href );
			if ( u.searchParams.has( 'rest_route' ) ) u.searchParams.set( 'rest_route', u.searchParams.get( 'rest_route' ) + p );
			else u.pathname += p;
			Object.entries( params ).forEach( ( [ k, v ] ) => v !== undefined && v !== null && u.searchParams.set( k, v ) );
			return u.toString();
		};
		const fechaDe = ( iso ) => {
			const [ y, m, d ] = iso.split( '-' ).map( Number );
			return new Date( y, m - 1, d );
		};

		function pintarDias() {
			cajaDias.innerHTML = '';
			estado.dias.forEach( ( d ) => {
				const f = fechaDe( d.fecha );
				const b = document.createElement( 'button' );
				b.type = 'button';
				b.className = 'pragui-agenda__dia';
				b.setAttribute( 'role', 'option' );
				b.dataset.fecha = d.fecha;
				b.disabled = ! d.horas.length;
				b.setAttribute( 'aria-selected', String( d.fecha === estado.fecha ) );
				b.setAttribute( 'aria-label', d.texto + ( d.horas.length ? `, ${ d.horas.length } horas libres` : ', sin horas' ) );
				b.innerHTML = `<span>${ DIAS[ f.getDay() ] }</span><strong>${ f.getDate() }</strong><span>${ MESES[ f.getMonth() ] }</span>`;
				b.addEventListener( 'click', () => elegirDia( d.fecha ) );
				cajaDias.appendChild( b );
			} );
			const ultimo = estado.dias[ estado.dias.length - 1 ];
			const limite = new Date();
			limite.setDate( limite.getDate() + ( cfg.maxDias || 30 ) );
			mas.hidden = ! ultimo || fechaDe( ultimo.fecha ) >= limite;
		}

		function pintarHoras() {
			cajaHoras.innerHTML = '';
			const dia = estado.dias.find( ( d ) => d.fecha === estado.fecha );
			if ( ! dia ) {
				const hay = estado.dias.some( ( d ) => d.horas.length );
				cajaHoras.innerHTML = `<p class="pragui-agenda__vacio">${ hay ? 'Elige un día.' : 'No quedan horas libres en estos días. Mira los días siguientes' + ( cfg.whatsapp ? ` o <a href="${ cfg.whatsapp }" target="_blank" rel="noopener">escríbeme por WhatsApp</a>` : '' ) + '.' }</p>`;
				return;
			}
			const grupos = [ [ 'Mañana', ( h ) => h < '13:00' ], [ 'Tarde', ( h ) => h >= '13:00' ] ];
			grupos.forEach( ( [ nombre, filtro ] ) => {
				const horas = dia.horas.filter( filtro );
				if ( ! horas.length ) return;
				const g = document.createElement( 'div' );
				g.className = 'pragui-agenda__grupo';
				g.innerHTML = `<p>${ nombre }</p>`;
				const lista = document.createElement( 'div' );
				lista.className = 'pragui-agenda__lista-horas';
				horas.forEach( ( h ) => {
					const b = document.createElement( 'button' );
					b.type = 'button';
					b.className = 'pragui-agenda__hora';
					b.textContent = h;
					b.setAttribute( 'aria-pressed', String( h === estado.hora ) );
					b.addEventListener( 'click', () => {
						estado.hora = h;
						pintarHoras();
						actualizarResumen();
					} );
					lista.appendChild( b );
				} );
				g.appendChild( lista );
				cajaHoras.appendChild( g );
			} );
		}

		function elegirDia( fecha ) {
			estado.fecha = fecha;
			estado.hora = null;
			cajaDias.querySelectorAll( '.pragui-agenda__dia' ).forEach( ( b ) => b.setAttribute( 'aria-selected', String( b.dataset.fecha === fecha ) ) );
			pintarHoras();
			actualizarResumen();
		}

		function actualizarResumen() {
			const s = servicio();
			const dia = estado.dias.find( ( d ) => d.fecha === estado.fecha );
			if ( dia && estado.hora ) {
				const mod = form.modalidad ? form.modalidad.value : '';
				resumen.innerHTML = `<strong>${ dia.texto.charAt( 0 ).toUpperCase() + dia.texto.slice( 1 ) }, ${ estado.hora }</strong><span>${ s.nombre } · ${ s.minutos } min${ mod ? ' · ' + mod : '' }${ s.precio ? ' · ' + s.precio : '' }</span>`;
				resumen.classList.add( 'listo' );
				boton.disabled = false;
			} else {
				resumen.textContent = 'Elige un día y una hora.';
				resumen.classList.remove( 'listo' );
				boton.disabled = true;
			}
		}

		async function cargar( desde, agregar ) {
			estado.cargando = true;
			raiz.classList.add( 'cargando' );
			try {
				const url = ruta( 'disponibles', { servicio: estado.servicio, dias: 14, desde: desde || null } );
				const r = await fetch( url, { headers: { Accept: 'application/json' } } );
				const j = await r.json();
				if ( ! r.ok || ! Array.isArray( j.dias ) ) throw new Error( j.message || 'sin datos' );
				estado.dias = agregar ? estado.dias.concat( j.dias ) : j.dias;
			} catch ( e ) {
				cajaHoras.innerHTML = '<p class="pragui-agenda__vacio">No se pudieron cargar las horas. Revisa tu conexión e intenta de nuevo.</p>';
			}
			estado.cargando = false;
			raiz.classList.remove( 'cargando' );
		}

		function primerDiaLibre() {
			const d = estado.dias.find( ( x ) => x.horas.length );
			return d ? d.fecha : null;
		}

		function ajustarModalidad() {
			const mods = servicio().modalidades;
			modalidad.hidden = mods.length < 2;
			modalidad.querySelectorAll( 'input' ).forEach( ( i ) => {
				i.disabled = ! mods.includes( i.value );
			} );
			if ( ! mods.includes( form.modalidad.value ) ) {
				modalidad.querySelector( `input[value="${ mods[ 0 ] }"]` ).checked = true;
			}
		}

		form.querySelectorAll( 'input[name=servicio]' ).forEach( ( i ) =>
			i.addEventListener( 'change', async () => {
				estado.servicio = Number( i.value );
				ajustarModalidad();
				await cargar();
				estado.fecha = estado.dias.some( ( d ) => d.fecha === estado.fecha && d.horas.length ) ? estado.fecha : primerDiaLibre();
				estado.hora = null;
				pintarDias();
				pintarHoras();
				actualizarResumen();
			} )
		);
		modalidad.addEventListener( 'change', actualizarResumen );

		mas.addEventListener( 'click', async () => {
			const ultimo = fechaDe( estado.dias[ estado.dias.length - 1 ].fecha );
			ultimo.setDate( ultimo.getDate() + 1 );
			const iso = `${ ultimo.getFullYear() }-${ String( ultimo.getMonth() + 1 ).padStart( 2, '0' ) }-${ String( ultimo.getDate() ).padStart( 2, '0' ) }`;
			const antes = estado.dias.length;
			await cargar( iso, true );
			pintarDias();
			cajaDias.children[ antes ]?.scrollIntoView( { behavior: 'smooth', inline: 'start', block: 'nearest' } );
		} );

		form.addEventListener( 'submit', async ( e ) => {
			e.preventDefault();
			error.hidden = true;
			form.querySelectorAll( '[aria-invalid]' ).forEach( ( x ) => x.removeAttribute( 'aria-invalid' ) );
			const datos = Object.fromEntries( new FormData( form ) );
			datos.servicio = estado.servicio;
			datos.fecha = estado.fecha;
			datos.hora = estado.hora;
			datos.acepto = !! form.acepto.checked;
			boton.disabled = true;
			const texto = boton.textContent;
			boton.textContent = 'Reservando…';
			try {
				const r = await fetch( ruta( 'reservar' ), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify( datos ) } );
				const j = await r.json();
				if ( ! r.ok ) {
					error.textContent = j.message || 'No se pudo reservar.';
					error.hidden = false;
					const campos = ( j.data && j.data.campos ) || {};
					Object.keys( campos ).forEach( ( k, n ) => {
						const el = form.elements[ k ];
						if ( el ) {
							el.setAttribute( 'aria-invalid', 'true' );
							if ( n === 0 ) el.focus();
						}
					} );
					if ( Object.keys( campos ).length ) error.textContent += ' ' + Object.values( campos ).join( ' ' );
					if ( j.code === 'ocupada' ) {
						await cargar();
						estado.hora = null;
						pintarDias();
						pintarHoras();
						actualizarResumen();
					}
					return;
				}
				mostrarListo( j, datos );
			} catch ( err ) {
				error.textContent = 'No se pudo conectar. Revisa tu internet e intenta de nuevo.';
				error.hidden = false;
			} finally {
				boton.textContent = texto;
				if ( ! raiz.classList.contains( 'reservada' ) ) actualizarResumen();
			}
		} );

		function mostrarListo( j, datos ) {
			const listo = $( '.pragui-agenda__listo' );
			if ( j.estado === 'pendiente' ) listo.querySelector( 'h3' ).textContent = 'Recibimos tu solicitud de hora';
			listo.querySelector( '.pragui-agenda__cuando' ).textContent = j.cuando.charAt( 0 ).toUpperCase() + j.cuando.slice( 1 );
			listo.querySelector( '.pragui-agenda__detalle' ).textContent = `${ j.servicio } · ${ j.modalidad }${ j.lugar ? ' · ' + j.lugar : '' }`;
			listo.querySelector( '.pragui-agenda__correo' ).textContent = `Te enviamos los detalles a ${ datos.correo }, con un enlace por si necesitas cancelar.`;
			const ics = [
				'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pragui//Agenda//ES', 'BEGIN:VEVENT',
				`UID:${ j.inicioUtc }-${ Math.random().toString( 36 ).slice( 2 ) }@pragui`,
				`DTSTAMP:${ new Date().toISOString().replace( /[-:]/g, '' ).replace( /\.\d+/, '' ) }`,
				`DTSTART:${ j.inicioUtc }`, `DTEND:${ j.finUtc }`,
				`SUMMARY:${ j.titulo.replace( /[,;]/g, ' ' ) }`,
				j.lugar ? `LOCATION:${ j.lugar.replace( /[,;]/g, ' ' ) }` : '',
				`DESCRIPTION:Para cancelar: ${ j.enlace }`,
				'END:VEVENT', 'END:VCALENDAR',
			].filter( Boolean ).join( '\r\n' );
			listo.querySelector( '.pragui-agenda__ics' ).href = URL.createObjectURL( new Blob( [ ics ], { type: 'text/calendar' } ) );
			const wa = listo.querySelector( '.pragui-agenda__wa' );
			if ( wa ) wa.href = `${ cfg.whatsapp }?text=${ encodeURIComponent( `Hola, soy ${ datos.nombre }. Reservé hora para el ${ j.cuando } (${ j.modalidad }).` ) }`;
			raiz.classList.add( 'reservada' );
			form.hidden = true;
			listo.hidden = false;
			listo.focus();
		}

		ajustarModalidad();
		estado.fecha = primerDiaLibre();
		pintarDias();
		pintarHoras();
		actualizarResumen();
		// Las horas de la página pueden venir de un caché: se refrescan al abrir.
		cargar().then( () => {
			if ( ! estado.dias.some( ( d ) => d.fecha === estado.fecha && d.horas.length ) ) estado.fecha = primerDiaLibre();
			pintarDias();
			pintarHoras();
			actualizarResumen();
		} );
	}

	const empezar = () => document.querySelectorAll( '.pragui-agenda[data-config]' ).forEach( iniciar );
	if ( document.readyState === 'loading' ) document.addEventListener( 'DOMContentLoaded', empezar );
	else empezar();
} )();
