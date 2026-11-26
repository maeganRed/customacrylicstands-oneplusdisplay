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

	function galleryThumbUrl( id ) {
		if ( ! window.wp || ! wp.media || ! wp.media.attachment ) {
			return '';
		}
		var attachment = wp.media.attachment( id );
		var sizes = attachment.get( 'sizes' ) || {};
		if ( sizes.thumbnail && sizes.thumbnail.url ) {
			return sizes.thumbnail.url;
		}
		return attachment.get( 'url' ) || '';
	}

	function makeGalleryItem( id, thumbUrl ) {
		var item = document.createElement( 'div' );
		item.className = 'opd-gallery-item';
		item.setAttribute( 'data-id', String( id ) );

		var img = document.createElement( 'img' );
		img.className = 'opd-gallery-thumb';
		img.src = thumbUrl || '';
		img.alt = String( id );
		item.appendChild( img );

		var up = document.createElement( 'button' );
		up.type = 'button';
		up.className = 'opd-gallery-move';
		up.setAttribute( 'data-dir', 'up' );
		up.title = 'Move up';
		up.textContent = '\u2191';
		item.appendChild( up );

		var down = document.createElement( 'button' );
		down.type = 'button';
		down.className = 'opd-gallery-move';
		down.setAttribute( 'data-dir', 'down' );
		down.title = 'Move down';
		down.textContent = '\u2193';
		item.appendChild( down );

		var remove = document.createElement( 'button' );
		remove.type = 'button';
		remove.className = 'opd-gallery-remove';
		remove.title = 'Remove';
		remove.textContent = '\u00d7';
		item.appendChild( remove );

		return item;
	}

	function syncGalleryInput( container ) {
		var field = container.closest( '.opd-field' );
		var input = field ? field.querySelector( '.opd-gallery-input' ) : null;
		if ( ! input ) {
			return;
		}
		var ids = [].map.call( container.querySelectorAll( '.opd-gallery-item' ), function ( item ) {
			return parseInt( item.getAttribute( 'data-id' ), 10 );
		} );
		input.value = ids.join( ',' );
	}

	function renderThumbs( container, ids ) {
		if ( ! container ) {
			return;
		}
		container.innerHTML = '';
		ids.forEach( function ( id ) {
			container.appendChild( makeGalleryItem( id, galleryThumbUrl( id ) ) );
		} );
		syncGalleryInput( container );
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

		var galleryRemove = target.closest( '.opd-gallery-remove' );
		if ( galleryRemove ) {
			var item = galleryRemove.closest( '.opd-gallery-item' );
			var thumbsHost = item.parentNode;
			thumbsHost.removeChild( item );
			syncGalleryInput( thumbsHost );
			return;
		}

		var galleryMove = target.closest( '.opd-gallery-move' );
		if ( galleryMove ) {
			var moved = galleryMove.closest( '.opd-gallery-item' );
			var sibling = galleryMove.getAttribute( 'data-dir' ) === 'up'
				? moved.previousElementSibling
				: moved.nextElementSibling;
			if ( sibling ) {
				if ( galleryMove.getAttribute( 'data-dir' ) === 'up' ) {
					moved.parentNode.insertBefore( moved, sibling );
				} else {
					moved.parentNode.insertBefore( sibling, moved );
				}
				syncGalleryInput( moved.parentNode );
			}
			return;
		}

		var pick = target.closest( '.opd-gallery-pick' );
		if ( pick ) {
			var field = pick.closest( '.opd-field' );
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
				var selected = frame.state().get( 'selection' ).map( function ( attachment ) {
					return attachment.toJSON();
				} );
				var seen = {};
				var ids = [];
				selected.forEach( function ( attachment ) {
					if ( ! seen[ attachment.id ] ) {
						seen[ attachment.id ] = true;
						ids.push( attachment.id );
					}
				} );
				renderThumbs( thumbs, ids );
			} );

			frame.open();
		}
	} );

	function initGallery() {
		/* Thumbnails are rendered server-side from the saved IDs. Keep the
		   hidden field in sync with that DOM order on load. */
		var containers = document.querySelectorAll( '.opd-gallery-thumbs' );
		for ( var i = 0; i < containers.length; i += 1 ) {
			syncGalleryInput( containers[ i ] );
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
