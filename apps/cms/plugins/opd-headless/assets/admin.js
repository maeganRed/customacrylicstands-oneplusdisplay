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

/**
 * AI copy panel: prompt -> web AI -> parse -> preview -> apply.
 * Every request is a fetch() with the wp_rest nonce; nothing is submitted
 * through the post form, so unsaved edits are never lost.
 */
( function () {
	'use strict';

	var cfg = window.opdCopyCfg;
	var root = document.getElementById( 'opd-ai' );
	if ( ! cfg || ! root ) {
		return;
	}

	var factsPromptBtn = root.querySelector( '.opd-ai-facts-prompt' );
	var factsCopyBtn   = root.querySelector( '.opd-ai-facts-copy' );
	var factsPromptOut = root.querySelector( '.opd-ai-facts-prompt-output' );
	var briefInput     = document.getElementById( 'opd-ai-brief' );
	var convertBtn     = root.querySelector( '.opd-ai-convert' );
	var copyBtn        = root.querySelector( '.opd-ai-copy' );
	var promptOut      = root.querySelector( '.opd-ai-prompt-output' );
	var factsInput     = document.getElementById( 'opd-field-opd_facts_block' );
	var rawInput       = root.querySelector( '.opd-ai-raw' );
	var parseBtn   = root.querySelector( '.opd-ai-parse' );
	var preview    = root.querySelector( '.opd-ai-preview' );
	var tableBody  = preview.querySelector( 'tbody' );
	var warnBox    = preview.querySelector( '.opd-ai-warnings' );
	var errorBox   = preview.querySelector( '.opd-ai-errors' );
	var softBox    = preview.querySelector( '.opd-ai-soft-errors' );
	var applyBtn   = preview.querySelector( '.opd-ai-apply' );
	var statusEl   = root.querySelector( '.opd-ai-status' );
	var savedAtEl  = root.querySelector( '.opd-ai-saved-at' );
	var lastResult = null;

	function say( message, kind ) {
		statusEl.textContent = message || '';
		statusEl.className = 'opd-ai-status' + ( kind ? ' opd-ai-msg-' + kind : '' );
	}

	function api( action, payload ) {
		return fetch( cfg.restUrl.replace( /\/+$/, '' ) + '/opd/v1/product-copy/' + action, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': cfg.nonce
			},
			body: JSON.stringify( payload )
		} ).then( function ( response ) {
			return response.text().then( function ( text ) {
				var body;
				try {
					body = JSON.parse( text );
				} catch ( error ) {
					body = { error: text || response.statusText || 'HTTP ' + response.status };
				}
				return { status: response.status, body: body };
			} );
		} );
	}

	function errorMessage( result ) {
		if ( ! result.body ) {
			return '请求失败';
		}
		if ( result.body.error ) {
			return result.body.error;
		}
		if ( result.body.message ) {
			return result.body.message;
		}
		if ( result.body.errors && result.body.errors.length ) {
			return result.body.errors.join( '；' );
		}
		return '请求失败（HTTP ' + result.status + '）';
	}

	function displayValue( value ) {
		if ( Array.isArray( value ) ) {
			return value.map( function ( item ) {
				if ( item && typeof item === 'object' ) {
					return Object.keys( item ).map( function ( key ) {
						return key + ': ' + ( item[ key ] || '' );
					} ).join( ' / ' );
				}
				return String( item );
			} ).join( ' | ' );
		}
		return value === null || value === undefined ? '' : String( value );
	}

	function countInfo( field, value ) {
		var text = displayValue( value );
		if ( 'items' === field.mode ) {
			return { count: Array.isArray( value ) ? value.length : 0, unit: ' 条' };
		}
		if ( 'words' === field.mode ) {
			return { count: text.trim() ? text.trim().split( /\s+/ ).length : 0, unit: ' 词' };
		}
		return { count: text.length, unit: ' 字符' };
	}

	function renderList( host, title, items, className ) {
		host.innerHTML = '';
		host.className = className;
		if ( ! items || ! items.length ) {
			host.hidden = true;
			return;
		}
		var heading = document.createElement( 'strong' );
		heading.textContent = title + '（' + items.length + '）';
		host.appendChild( heading );
		var list = document.createElement( 'ul' );
		items.forEach( function ( item ) {
			var li = document.createElement( 'li' );
			li.textContent = item;
			list.appendChild( li );
		} );
		host.appendChild( list );
		host.hidden = false;
	}

	function renderPreview( body ) {
		tableBody.innerHTML = '';
		( cfg.fields || [] ).forEach( function ( field ) {
			var value = body.fields ? body.fields[ field.key ] : '';
			var full = displayValue( value );
			var info = countInfo( field, value );
			var range = ( field.min ? field.min + '\u2013' : '' ) + ( field.max ? field.max : '\u221e' );
			var bad = ( field.min && info.count < field.min ) || ( field.max && info.count > field.max );

			var tr = document.createElement( 'tr' );

			var labelCell = document.createElement( 'td' );
			labelCell.textContent = field.label;
			tr.appendChild( labelCell );

			var valueCell = document.createElement( 'td' );
			var textSpan = document.createElement( 'span' );
			textSpan.className = 'opd-ai-value-text';
			if ( full.length > 160 ) {
				textSpan.textContent = full.slice( 0, 160 ) + '\u2026';
			} else {
				textSpan.textContent = full;
			}
			valueCell.appendChild( textSpan );

			if ( full.length > 160 ) {
				var toggle = document.createElement( 'button' );
				toggle.type = 'button';
				toggle.className = 'button-link opd-ai-toggle';
				toggle.textContent = '\u5c55\u5f00';
				toggle.setAttribute( 'data-short', textSpan.textContent );
				toggle.setAttribute( 'data-full', full );
				valueCell.appendChild( toggle );
			}
			tr.appendChild( valueCell );

			var countCell = document.createElement( 'td' );
			countCell.textContent = info.count + info.unit + ' / ' + range;
			if ( bad ) {
				countCell.className = 'opd-ai-count-bad';
			}
			tr.appendChild( countCell );

			tableBody.appendChild( tr );
		} );

		// Older endpoints without hard_errors treat every error as hard.
		var hardErrors = body.hard_errors || body.errors || [];
		var softErrors = body.soft_errors || [];
		renderList( errorBox, '\u786c\u9519\u8bef', hardErrors, 'opd-ai-errors' );
		renderList( softBox, '\u8f6f\u9519\u8bef', softErrors, 'opd-ai-soft-errors' );
		renderList( warnBox, '\u8b66\u544a', body.warnings, 'opd-ai-warnings' );
		applyBtn.disabled = hardErrors.length > 0;
		applyBtn.textContent = ! hardErrors.length && softErrors.length
			? '\u4ecd\u8981\u5e94\u7528\uff08\u5ffd\u7565 ' + softErrors.length + ' \u6761\uff09'
			: '\u5e94\u7528\u5230\u5b57\u6bb5';
		preview.hidden = false;
	}

	preview.addEventListener( 'click', function ( event ) {
		var toggle = event.target.closest( '.opd-ai-toggle' );
		if ( ! toggle ) {
			return;
		}
		var span = toggle.parentNode.querySelector( '.opd-ai-value-text' );
		var expanded = toggle.getAttribute( 'data-expanded' ) === '1';
		if ( expanded ) {
			span.textContent = toggle.getAttribute( 'data-short' );
			toggle.textContent = '\u5c55\u5f00';
			toggle.setAttribute( 'data-expanded', '0' );
		} else {
			span.textContent = toggle.getAttribute( 'data-full' );
			toggle.textContent = '\u6536\u8d77';
			toggle.setAttribute( 'data-expanded', '1' );
		}
	} );

	function isNewPostScreen() {
		return window.location.pathname.indexOf( 'post-new.php' ) >= 0
			|| !! ( document.body && /(?:^|\s)post-new-php(?:\s|$)/.test( document.body.className ) );
	}

	function getPostId( quiet ) {
		if ( cfg.postId ) {
			return cfg.postId;
		}
		// New posts have an auto-draft ID in the classic editor form even
		// when get_the_ID() was 0 at enqueue time.
		var field = document.getElementById( 'post_ID' );
		var id = field ? parseInt( field.value, 10 ) : 0;
		if ( id > 0 ) {
			return id;
		}
		if ( ! quiet ) {
			say( '\u8bf7\u5148\u4fdd\u5b58\u4e00\u6b21\u8349\u7a3f\u3002', 'error' );
		}
		return 0;
	}

	function aiState() {
		return {
			opd_ai_brief: briefInput ? briefInput.value : '',
			opd_ai_facts_prompt: factsPromptOut.value,
			opd_ai_detail_prompt: promptOut.value,
			opd_ai_raw: rawInput.value
		};
	}

	function saveState() {
		// post-new.php starts as an auto-draft. Idle autosave is skipped there;
		// the apply request writes the whole panel once the post is a draft.
		if ( isNewPostScreen() ) {
			return;
		}
		var postId = getPostId( true );
		if ( ! postId ) {
			return;
		}
		var payload = aiState();
		payload.post_id = postId;
		return fetch( cfg.restUrl.replace( /\/+$/, '' ) + '/opd/v1/ai-save', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-WP-Nonce': cfg.nonce
			},
			body: JSON.stringify( payload )
		} ).then( function ( response ) {
			return response.json().catch( function () {
				return {};
			} ).then( function ( body ) {
				return { status: response.status, body: body };
			} );
		} ).then( function ( result ) {
			if ( result.status >= 200 && result.status < 300 && result.body.saved_at && savedAtEl ) {
				savedAtEl.textContent = '\u4e0a\u6b21\u81ea\u52a8\u4fdd\u5b58\uff1a' + result.body.saved_at;
			}
		} ).catch( function () {
			// Best effort only: a failed autosave must never block editing.
		} );
	}

	var saveTimer = null;
	function queueSave() {
		if ( saveTimer ) {
			clearTimeout( saveTimer );
		}
		saveTimer = setTimeout( function () {
			saveTimer = null;
			saveState();
		}, 1500 );
	}

	if ( briefInput ) {
		briefInput.addEventListener( 'input', queueSave );
	}
	if ( rawInput ) {
		rawInput.addEventListener( 'input', queueSave );
	}

	function copyTextarea( textarea ) {
		function fallback() {
			try {
				textarea.focus();
				textarea.select();
				return document.execCommand( 'copy' );
			} catch ( error ) {
				return false;
			}
		}
		function report( copied ) {
			say( copied ? '\u5df2\u590d\u5236\u5230\u526a\u8d34\u677f\u3002' : '\u590d\u5236\u5931\u8d25\uff0c\u8bf7\u624b\u52a8\u9009\u4e2d\u6587\u672c\u3002', copied ? 'ok' : 'error' );
		}
		if ( navigator.clipboard && navigator.clipboard.writeText ) {
			navigator.clipboard.writeText( textarea.value ).then( function () {
				report( true );
			}, function () {
				report( fallback() );
			} );
		} else {
			report( fallback() );
		}
	}

	factsPromptBtn.addEventListener( 'click', function () {
		// Static template: works on a new, unsaved product too.
		say( '\u6b63\u5728\u751f\u6210\u4e8b\u5b9e\u5361\u63d0\u793a\u8bcd\u2026', 'info' );
		api( 'facts-prompt', { brief: briefInput ? briefInput.value : '' } ).then( function ( result ) {
			if ( result.status >= 200 && result.status < 300 && result.body.prompt ) {
				factsPromptOut.value = result.body.prompt;
				factsCopyBtn.disabled = false;
				saveState();
				say( '\u4e8b\u5b9e\u5361\u63d0\u793a\u8bcd\u5df2\u751f\u6210\u3002', 'ok' );
			} else {
				say( errorMessage( result ), 'error' );
			}
		} ).catch( function ( error ) {
			say( '\u8bf7\u6c42\u5931\u8d25\uff1a' + error.message, 'error' );
		} );
	} );

	factsCopyBtn.addEventListener( 'click', function () {
		copyTextarea( factsPromptOut );
	} );

	convertBtn.addEventListener( 'click', function () {
		var postId = getPostId();
		if ( ! postId ) {
			return;
		}
		if ( ! factsInput || ! factsInput.value.trim() ) {
			say( '\u8bf7\u5148\u628a\u4e8b\u5b9e\u5361\u7c98\u8d34\u5230\u4e0a\u9762\u7684\u8f93\u5165\u6846\u3002', 'error' );
			return;
		}
		say( '\u6b63\u5728\u89e3\u6790\u5e76\u4fdd\u5b58\u4e8b\u5b9e\u5361\u2026', 'info' );
		api( 'facts', { post_id: postId, block: factsInput.value } ).then( function ( result ) {
			if ( result.status === 200 && result.body.ok && result.body.prompt ) {
				promptOut.value = result.body.prompt;
				copyBtn.disabled = false;
				saveState();
				var ignored = result.body.ignored_lines ? result.body.ignored_lines.length : 0;
				say( '\u4e8b\u5b9e\u5361\u5df2\u4fdd\u5b58\uff08\u8349\u7a3f\uff09\uff0c\u63d0\u793a\u8bcd\u5df2\u751f\u6210' + ( ignored ? '\uff08\u5ffd\u7565\u4e86 ' + ignored + ' \u884c\uff09' : '' ) + '\u3002', 'ok' );
				return;
			}
			var lines = result.body.errors && result.body.errors.length ? result.body.errors : [ errorMessage( result ) ];
			say( lines.join( '\n' ), 'error' );
		} ).catch( function ( error ) {
			say( '\u8bf7\u6c42\u5931\u8d25\uff1a' + error.message, 'error' );
		} );
	} );

	copyBtn.addEventListener( 'click', function () {
		copyTextarea( promptOut );
	} );

	parseBtn.addEventListener( 'click', function () {
		var postId = getPostId();
		if ( ! postId ) {
			return;
		}
		say( '\u6b63\u5728\u89e3\u6790\u2026', 'info' );
		api( 'parse', { post_id: postId, raw: rawInput.value } ).then( function ( result ) {
		lastResult = result.body;
		renderPreview( result.body );
			if ( result.status >= 200 && result.status < 300 ) {
				say( '\u89e3\u6790\u5b8c\u6210\u3002', result.body.warnings && result.body.warnings.length ? 'info' : 'ok' );
			} else {
				say( errorMessage( result ), 'error' );
			}
		} ).catch( function ( error ) {
			say( '\u8bf7\u6c42\u5931\u8d25\uff1a' + error.message, 'error' );
		} );
	} );

	applyBtn.addEventListener( 'click', function () {
		if ( ! lastResult ) {
			return;
		}
		var hardErrors = lastResult.hard_errors || lastResult.errors || [];
		if ( hardErrors.length ) {
			say( '\u89e3\u6790\u7ed3\u679c\u6709\u786c\u9519\u8bef\uff0c\u4e0d\u80fd\u5e94\u7528\u3002', 'error' );
			return;
		}

		var softErrors      = lastResult.soft_errors || [];
		var warningCount    = lastResult.warnings ? lastResult.warnings.length : 0;
		var confirmWarnings = false;
		var force           = false;
		var lines           = [];
		if ( softErrors.length ) {
			lines = lines.concat( softErrors.slice( 0, 3 ).map( function ( error, index ) {
				return ( index + 1 ) + '. ' + error;
			} ) );
			if ( softErrors.length > 3 ) {
				lines.push( '\u8fd8\u6709 ' + ( softErrors.length - 3 ) + ' \u6761\u8f6f\u9519\u8bef' );
			}
		}
		if ( warningCount ) {
			lines = lines.concat( lastResult.warnings.slice( 0, 3 ).map( function ( warning, index ) {
				return ( index + 1 ) + '. ' + warning;
			} ) );
			if ( warningCount > 3 ) {
				lines.push( '\u8fd8\u6709 ' + ( warningCount - 3 ) + ' \u6761\u8b66\u544a' );
			}
		}
		if ( lines.length ) {
			var title = softErrors.length
				? '\u8fd8\u6709 ' + softErrors.length + ' \u6761\u8f6f\u9519\u8bef\uff0c\u786e\u8ba4\u5f3a\u5236\u5e94\u7528\uff1f'
				: '\u8fd8\u6709 ' + warningCount + ' \u6761\u8b66\u544a\uff0c\u786e\u8ba4\u7ee7\u7eed\uff1f';
			if ( ! window.confirm( title + '\n\n' + lines.join( '\n' ) ) ) {
				return;
			}
			confirmWarnings = warningCount > 0;
			force           = softErrors.length > 0; // one click: confirm and apply immediately
		}

		var originalText = applyBtn.textContent;
		function setBusy( busy ) {
			applyBtn.disabled = busy;
			applyBtn.textContent = busy ? '\u6b63\u5728\u5e94\u7528\u2026' : originalText;
		}
		function showFailure( body, message ) {
			setBusy( false );
			var hard = body && body.hard_errors ? body.hard_errors : ( body && body.errors && body.errors.length ? body.errors : [ message ] );
			renderList( errorBox, '\u786c\u9519\u8bef', hard, 'opd-ai-errors' );
			renderList( softBox, '\u8f6f\u9519\u8bef', body ? body.soft_errors : [], 'opd-ai-soft-errors' );
			renderList( warnBox, '\u8b66\u544a', body ? body.warnings : [], 'opd-ai-warnings' );
			preview.hidden = false;
			say( message, 'error' );
			if ( statusEl.scrollIntoView ) {
				statusEl.scrollIntoView( { behavior: 'smooth', block: 'center' } );
			}
		}
		function send( confirm, forceApply, retried ) {
			setBusy( true );
			say( '\u6b63\u5728\u5199\u5165\u5b57\u6bb5\u2026', 'info' );
			var state = aiState();
			api( 'apply', {
				post_id: getPostId(),
				raw: rawInput.value,
				confirm_warnings: confirm,
				force: forceApply,
				opd_ai_brief: state.opd_ai_brief,
				opd_ai_facts_prompt: state.opd_ai_facts_prompt,
				opd_ai_detail_prompt: state.opd_ai_detail_prompt,
				opd_ai_raw: state.opd_ai_raw
			} ).then( function ( result ) {
				if ( result.status === 200 && result.body.ok ) {
					// On post-new.php a reload would open a brand-new empty
					// form. Go to the auto-draft we actually wrote instead.
					if ( result.body.post_id && isNewPostScreen() ) {
						window.location.href = 'post.php?post=' + encodeURIComponent( result.body.post_id ) + '&action=edit';
					} else {
						window.location.reload();
					}
					return;
				}
				// Server still asked for confirmation: retry once automatically.
				if ( result.status === 409 && ! retried ) {
					send( true, forceApply, true );
					return;
				}
				showFailure( result.body, errorMessage( result ) );
			} ).catch( function ( error ) {
				showFailure( {}, '\u8bf7\u6c42\u5931\u8d25\uff1a' + error.message );
			} );
		}

		send( confirmWarnings, force, false );
	} );
}() );
