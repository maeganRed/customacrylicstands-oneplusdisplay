<?php
/**
 * Tell the Astro SSR site to drop its REST cache when content changes.
 *
 * Configure in wp-config.php:
 *   define( 'OPD_ASTRO_REVALIDATE_URL', 'http://localhost:4321/api/revalidate' );
 *   define( 'OPD_ASTRO_REVALIDATE_SECRET', 'same-secret-as-.env' );
 *
 * If either constant is missing this file does nothing, so installing the
 * plugin never breaks the WordPress admin on a site that has no Astro front end.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function opd_headless_revalidate( $slug, $type = 'post' ) {
	if ( ! defined( 'OPD_ASTRO_REVALIDATE_URL' ) || ! defined( 'OPD_ASTRO_REVALIDATE_SECRET' ) ) {
		return;
	}
	if ( ! $slug ) {
		return;
	}

	/* save_post can fire more than once per edit; one call per request is enough. */
	static $sent = false;
	if ( $sent ) {
		return;
	}
	$sent = true;

	wp_remote_post(
		OPD_ASTRO_REVALIDATE_URL,
		array(
			'timeout' => 2,
			'headers' => array( 'Content-Type' => 'application/json' ),
			'body'    => wp_json_encode(
				array(
					'secret' => OPD_ASTRO_REVALIDATE_SECRET,
					'slug'   => $slug,
					'type'   => $type,
				)
			),
		)
	);
}

add_action( 'save_post', 'opd_headless_revalidate_on_save', 10, 1 );

function opd_headless_revalidate_on_save( $post_id ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}
	$post = get_post( $post_id );
	if ( ! $post || 'publish' !== $post->post_status ) {
		return;
	}
	opd_headless_revalidate( $post->post_name, $post->post_type );
}

add_action( 'edited_term', 'opd_headless_revalidate_on_term', 10, 3 );

function opd_headless_revalidate_on_term( $term_id, $tt_id, $taxonomy ) {
	$term = get_term( $term_id, $taxonomy );
	if ( ! $term || is_wp_error( $term ) ) {
		return;
	}
	opd_headless_revalidate( $term->slug, 'term:' . $taxonomy );
}

add_action( 'delete_post', 'opd_headless_revalidate_on_delete', 10, 1 );

function opd_headless_revalidate_on_delete( $post_id ) {
	$post = get_post( $post_id );
	if ( $post ) {
		opd_headless_revalidate( $post->post_name, $post->post_type );
	}
}
