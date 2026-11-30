<?php
/**
 * Key-authenticated ingest route for the Astro /api/inquiry handler.
 *
 * This route only writes. It deliberately exposes nothing: the key is read
 * from a WP option (never hard-coded) and compared with hash_equals().
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'OPD_INQUIRY_MAX_UPLOAD', 20 * 1024 * 1024 );

/**
 * Allowed attachment types: last extension => acceptable MIME types.
 * Mirrors allowedAttachmentTypes in src/data/inquiry.ts.
 */
function opd_inquiry_allowed_attachment_types() {
	return array(
		'jpg'  => array( 'image/jpeg' ),
		'jpeg' => array( 'image/jpeg' ),
		'png'  => array( 'image/png' ),
		'webp' => array( 'image/webp' ),
		'gif'  => array( 'image/gif' ),
		'heic' => array( 'image/heic', 'image/heif' ),
		'heif' => array( 'image/heic', 'image/heif' ),
		'avif' => array( 'image/avif' ),
		'pdf'  => array( 'application/pdf' ),
	);
}

/** Last extension (so a.jpg.php is judged as php) and MIME must both match. */
function opd_inquiry_attachment_allowed( $filename, $mime ) {
	$extension = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );
	$whitelist = opd_inquiry_allowed_attachment_types();
	if ( '' === $extension || ! isset( $whitelist[ $extension ] ) ) {
		return false;
	}
	$mime = strtolower( trim( explode( ';', (string) $mime )[0] ) );
	return in_array( $mime, $whitelist[ $extension ], true );
}

add_action( 'rest_api_init', 'opd_inquiry_register_ingest_route' );

function opd_inquiry_register_ingest_route() {
	register_rest_route(
		'opd/v1',
		'/inquiry',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_inquiry_ingest',
			'permission_callback' => 'opd_inquiry_ingest_auth',
		)
	);
}

/** Shared-secret check. Returns a WP_Error so WP turns it into HTTP 401. */
function opd_inquiry_ingest_auth( $request ) {
	$sent = $request->get_header( 'X-OPD-Key' );
	$key  = function_exists( 'opd_inquiry_get_ingest_key' ) ? opd_inquiry_get_ingest_key() : '';
	if ( ! is_string( $sent ) || '' === $key || ! hash_equals( $key, $sent ) ) {
		return new WP_Error(
			'opd_inquiry_unauthorized',
			__( 'Unauthorized', 'opd-headless' ),
			array( 'status' => 401 )
		);
	}
	return true;
}

function opd_inquiry_ingest( $request ) {
	$data = $request->get_json_params();
	if ( ! is_array( $data ) ) {
		return new WP_Error(
			'opd_inquiry_bad_request',
			__( 'Expected a JSON object.', 'opd-headless' ),
			array( 'status' => 400 )
		);
	}

	$name      = sanitize_text_field( isset( $data['name'] ) ? (string) $data['name'] : '' );
	$email     = sanitize_email( isset( $data['email'] ) ? (string) $data['email'] : '' );
	$company   = sanitize_text_field( isset( $data['company'] ) ? (string) $data['company'] : '' );
	$whatsapp  = sanitize_text_field( isset( $data['whatsapp'] ) ? (string) $data['whatsapp'] : '' );
	/* Textarea sanitizing strips markup but keeps the visitor's line breaks. */
	$message   = sanitize_textarea_field( isset( $data['message'] ) ? (string) $data['message'] : '' );
	$source    = sanitize_text_field( isset( $data['source'] ) ? (string) $data['source'] : '' );
	$page_url  = esc_url_raw( isset( $data['pageUrl'] ) ? (string) $data['pageUrl'] : '' );
	$mail      = isset( $data['mailStatus'] ) && 'sent' === $data['mailStatus'] ? 'sent' : 'failed';

	$forwarded = $request->get_header( 'X-Forwarded-For' );
	$ip        = is_string( $forwarded ) && '' !== $forwarded
		? trim( explode( ',', $forwarded )[0] )
		: ( isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '' );
	$ip        = sanitize_text_field( $ip );

	if ( '' === $name || '' === $email || '' === $message ) {
		return new WP_Error(
			'opd_inquiry_bad_request',
			__( 'name, email and message are required.', 'opd-headless' ),
			array( 'status' => 400 )
		);
	}

	/* Decode and size-check every file before anything is written to the DB. */
	$raw_files = isset( $data['attachments'] ) && is_array( $data['attachments'] ) ? $data['attachments'] : array();
	$files     = array();
	$total     = 0;
	foreach ( $raw_files as $raw ) {
		if ( ! is_array( $raw ) ) {
			continue;
		}
		$encoded = isset( $raw['content'] ) && is_string( $raw['content'] ) ? $raw['content'] : '';
		$binary  = base64_decode( $encoded, true );
		if ( false === $binary || '' === $binary ) {
			continue;
		}
		$size = strlen( $binary );
		if ( $size > OPD_INQUIRY_MAX_UPLOAD || $total + $size > OPD_INQUIRY_MAX_UPLOAD ) {
			return new WP_Error(
				'opd_inquiry_too_large',
				__( 'Attachments exceed the 20MB limit.', 'opd-headless' ),
				array( 'status' => 400 )
			);
		}
		$filename = sanitize_file_name( isset( $raw['filename'] ) && is_string( $raw['filename'] ) ? $raw['filename'] : '' );
		if ( '' === $filename ) {
			$filename = 'attachment';
		}
		$mime = isset( $raw['type'] ) && is_string( $raw['type'] ) ? sanitize_mime_type( $raw['type'] ) : 'application/octet-stream';
		if ( ! opd_inquiry_attachment_allowed( $filename, $mime ) ) {
			return new WP_Error(
				'opd_inquiry_invalid_attachment',
				__( 'Only JPG, PNG, WebP, GIF, HEIC, AVIF images or PDF files are allowed.', 'opd-headless' ),
				array( 'status' => 400 )
			);
		}
		/* The sideload MIME is derived from the whitelist, never from the
		   client-supplied type, so a spoofed type cannot land in the media lib. */
		$whitelist = opd_inquiry_allowed_attachment_types();
		$extension = strtolower( pathinfo( $filename, PATHINFO_EXTENSION ) );
		$total    += $size;
		$files[] = array(
			'name' => $filename,
			'type' => $whitelist[ $extension ][0],
			'data' => $binary,
		);
	}

	$title = '' === $company ? $name : $name . ' — ' . $company;
	$post_id = wp_insert_post(
		array(
			'post_type'   => 'opd_inquiry',
			'post_status' => 'publish',
			'post_title'  => $title,
			'post_date'   => current_time( 'mysql' ),
		),
		true
	);
	if ( is_wp_error( $post_id ) || ! $post_id ) {
		return new WP_Error(
			'opd_inquiry_save_failed',
			__( 'Could not store the inquiry.', 'opd-headless' ),
			array( 'status' => 500 )
		);
	}

	update_post_meta( $post_id, 'opd_inq_email', $email );
	update_post_meta( $post_id, 'opd_inq_company', $company );
	update_post_meta( $post_id, 'opd_inq_whatsapp', $whatsapp );
	update_post_meta( $post_id, 'opd_inq_message', $message );
	update_post_meta( $post_id, 'opd_inq_source', $source );
	update_post_meta( $post_id, 'opd_inq_page_url', $page_url );
	update_post_meta( $post_id, 'opd_inq_mail', $mail );
	update_post_meta( $post_id, 'opd_inq_read', '0' );
	update_post_meta( $post_id, 'opd_inq_ip', $ip );

	if ( $files ) {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$attachment_ids = array();
		foreach ( $files as $file ) {
			$upload = wp_upload_bits( $file['name'], null, $file['data'] );
			if ( ! empty( $upload['error'] ) ) {
				continue;
			}
			$attachment_id = media_handle_sideload(
				array(
					'name'     => $file['name'],
					'type'     => $file['type'],
					'tmp_name' => $upload['file'],
					'error'    => 0,
					'size'     => strlen( $file['data'] ),
				),
				$post_id
			);
			if ( is_wp_error( $attachment_id ) ) {
				if ( file_exists( $upload['file'] ) ) {
					wp_delete_file( $upload['file'] );
				}
				continue;
			}
			$attachment_ids[] = (int) $attachment_id;
		}
		if ( $attachment_ids ) {
			update_post_meta( $post_id, 'opd_inq_files', $attachment_ids );
		}
	}

	return rest_ensure_response(
		array(
			'ok' => true,
			'id' => (int) $post_id,
		)
	);
}
