/* Agrega al mensaje de consulta la talla y el color que el cliente eligió en el producto
   (sirve con los botones de WooCommerce por bloques y con los menús desplegables clásicos). */
( function () {
	var boton = document.querySelector( '.pragui-wa-consulta' );
	if ( ! boton ) return;
	var base = boton.getAttribute( 'href' ).split( '?text=' )[ 0 ];
	function elegidos() {
		var lista = [];
		document.querySelectorAll( '.wc-block-product-filter-chips__item[aria-checked="true"]' ).forEach( function ( b ) {
			lista.push( b.value || b.getAttribute( 'aria-label' ) );
		} );
		document.querySelectorAll( 'form.cart select[name^="attribute_"]' ).forEach( function ( s ) {
			if ( s.value ) lista.push( s.options[ s.selectedIndex ].text );
		} );
		return lista;
	}
	function actualizar() {
		var e = elegidos();
		var texto = 'Hola, quiero consultar por: ' + boton.dataset.producto + ( e.length ? ' (' + e.join( ', ' ) + ')' : '' ) + ' ' + boton.dataset.url;
		boton.setAttribute( 'href', base + '?text=' + encodeURIComponent( texto ) );
	}
	document.addEventListener( 'click', function ( ev ) {
		if ( ev.target.closest && ev.target.closest( '.wc-block-product-filter-chips__item' ) ) setTimeout( actualizar, 60 );
	} );
	document.addEventListener( 'change', actualizar );
	boton.addEventListener( 'mouseenter', actualizar );
	boton.addEventListener( 'focus', actualizar );
	actualizar();
} )();
