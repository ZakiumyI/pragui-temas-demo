/* Agrega al mensaje de consulta la talla y el color que el cliente eligió en el producto. */
( function () {
	var boton = document.querySelector( '.pragui-wa-consulta' );
	if ( ! boton ) return;
	var base = boton.getAttribute( 'href' ).split( '?text=' )[ 0 ];
	function actualizar() {
		var elegidos = [];
		document.querySelectorAll( 'form.cart select[name^="attribute_"], form.cart input[name^="attribute_"]:checked' ).forEach( function ( campo ) {
			if ( ! campo.value ) return;
			var opcion = campo.tagName === 'SELECT' ? campo.options[ campo.selectedIndex ].text : campo.value;
			elegidos.push( opcion );
		} );
		var texto = 'Hola, quiero consultar por: ' + boton.dataset.producto + ( elegidos.length ? ' (' + elegidos.join( ', ' ) + ')' : '' ) + ' ' + boton.dataset.url;
		boton.setAttribute( 'href', base + '?text=' + encodeURIComponent( texto ) );
	}
	document.addEventListener( 'change', function ( e ) {
		if ( e.target.closest && e.target.closest( 'form.cart' ) ) actualizar();
	} );
	actualizar();
} )();
