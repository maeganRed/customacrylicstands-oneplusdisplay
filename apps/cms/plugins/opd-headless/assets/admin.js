/**
 * OPD Headless product metabox helpers. Vanilla JS, no build step.
 * - live character / word counters with a red out-of-range state
 * - add / remove repeatable rows, keeping the name indexes sequential
 * - WordPress media picker for the gallery attachment IDs
 */
( function () {
	'use strict';

	function countValue( input, mode ) {
		var text = ( input.value || '' ).trim();
		if ( 'words' === mode ) {
			return text ? text.split( /\s+/ ).length : 0;
		}
		return text.length;
	}

	function updateCounter( input ) {
		var mode = input.getAttribute( 'data-count' );
		if ( ! mode ) {
			return;
		}
		var min = parseInt( input.getAttribute( 'data-min' ) || '0', 10 );
		var max = parseInt( input.getAttribute( 'data-max' ) || '0', 10 );
		var count = countValue( input, mode );
		var unit = 'words' === mode ? ' words' : ' chars';

		var span = input.nextElementSibling;
		if ( ! span || ! span.classList.contains( 'opd-counter' ) ) {
			span = document.createElement( 'span' );
			span.className = 'opd-counter';
			input.parentNode.insertBefore( span, input.nextSibling );
		}

		var range = ( min ? min + '\u2013' : '' ) + ( max ? max : '\u221e' );
		span.textContent = count + unit + ' / ' + range;
		var outOfRange = ( min && count < min ) || ( max && count > max );
		span.classList.toggle( 'opd-counter-bad', !! outOfRange );
	}

	function initCounters( root ) {
		var scope = root || document;
		var inputs = scope.querySelectorAll( '[data-count]' );
		for ( var i = 0; i < inputs.length; i += 1 ) {
			updateCounter( inputs[ i ] );
		}
	}

	function renumber( block ) {
		var rows = block.querySelectorAll( '.opd-rows > .opd-row' );
		for ( var i = 0; i < rows.length; i += 1 ) {
			var marker = rows[ i ].querySelector( '.opd-row-index' );
			if ( marker ) {
				marker.textContent = String( i + 1 );
			}
			var fields = rows[ i ].querySelectorAll( 'input[name], textarea[name]' );
			for ( var j = 0; j < fields.length; j += 1 ) {
				fields[ j ].name = fields[ j ].name.replace( /\[\d+\]/, '[' + i + ']' );
			}
		}
	}

	function addRow( block ) {
		if ( ! block ) {
			return;
		}
		var max = parseInt( block.getAttribute( 'data-max' ) || '0', 10 );
		var rowsHost = block.querySelector( '.opd-rows' );
		var current = rowsHost.querySelectorAll( '.opd-row' ).length;
		if ( max && current >= max ) {
			window.alert( 'Maximum ' + max + ' rows.' );
			return;
		}
		var template = block.querySelector( '.opd-row-template' );
		if ( ! template ) {
			return;
		}
		var wrapper = document.createElement( 'div' );
		wrapper.innerHTML = template.innerHTML.replace( /__INDEX__/g, String( current ) ).trim();
		rowsHost.appendChild( wrapper.firstChild );
		renumber( block );
		initCounters( block );
	}

	function removeRow( block, row ) {
		if ( ! block || ! row ) {
			return;
		}
		var min = parseInt( block.getAttribute( 'data-min' ) || '0', 10 );
		var count = block.querySelectorAll( '.opd-rows > .opd-row' ).length;
		if ( count <= min ) {
			window.alert( 'Minimum ' + min + ' rows.' );
			return;
		}
		row.parentNode.removeChild( row );
		renumber( block );
	}

	function renderThumbs( container, ids ) {
		if ( ! container ) {
			return;
		}
		container.innerHTML = '';
		ids.forEach( function ( id ) {
			var img = document.createElement( 'img' );
			img.src = window.wp && wp.media && wp.media.attachment
				? ( wp.media.attachment( id ).get( 'url' ) || '' )
				: '';
			img.alt = String( id );
			img.title = String( id );
			container.appendChild( img );
		} );
	}

	document.addEventListener( 'input', function ( event ) {
		if ( event.target && event.target.hasAttribute( 'data-count' ) ) {
			updateCounter( event.target );
		}
	} );

	document.addEventListener( 'click', function ( event ) {
		var target = event.target;

		var add = target.closest( '.opd-add-row' );
		if ( add ) {
			addRow( add.closest( '.opd-repeatable' ) );
			return;
		}

		var remove = target.closest( '.opd-remove-row' );
		if ( remove ) {
			removeRow( remove.closest( '.opd-repeatable' ), remove.closest( '.opd-row' ) );
			return;
		}

		var pick = target.closest( '.opd-gallery-pick' );
		if ( pick ) {
			var field = pick.closest( '.opd-field' );
			var input = field.querySelector( '.opd-gallery-input' );
			var thumbs = field.querySelector( '.opd-gallery-thumbs' );

			if ( ! window.wp || ! wp.media ) {
				return;
			}

			var frame = wp.media( {
				title: 'Select gallery images',
				button: { text: 'Use selected images' },
				multiple: true
			} );

			frame.on( 'select', function () {
				var ids = frame.state().get( 'selection' ).map( function ( attachment ) {
					return attachment.toJSON().id;
				} );
				input.value = ids.join( ',' );
				renderThumbs( thumbs, ids );
			} );

			frame.open();
		}
	} );

	function initGallery() {
		var inputs = document.querySelectorAll( '.opd-gallery-input' );
		for ( var i = 0; i < inputs.length; i += 1 ) {
			var value = ( inputs[ i ].value || '' ).trim();
			if ( ! value ) {
				continue;
			}
			renderThumbs(
				inputs[ i ].parentNode.querySelector( '.opd-gallery-thumbs' ),
				value.split( ',' ).map( function ( id ) {
					return parseInt( id, 10 );
				} )
			);
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', function () {
			initCounters();
			initGallery();
		} );
	} else {
		initCounters();
		initGallery();
	}
}() );
