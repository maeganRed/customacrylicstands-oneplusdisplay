<?php
/**
 * Admin bar shortcut to the Astro site.
 *
 * WordPress renders top-level admin bar nodes in insertion order. Core adds
 * `site-name` ("Visit Site") at priority 30, so registering at 31 puts this
 * node directly underneath it without touching any other node's position.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'admin_bar_menu', 'opd_headless_admin_bar_astro_link', 31 );

function opd_headless_admin_bar_astro_link( $wp_admin_bar ) {
	if ( ! is_user_logged_in() || ! current_user_can( 'edit_posts' ) ) {
		return;
	}

	$url = defined( 'OPD_ASTRO_SITE_URL' ) ? OPD_ASTRO_SITE_URL : 'http://localhost:4321/';

	$wp_admin_bar->add_node(
		array(
			'id'    => 'opd-astro-site',
			'title' => '<span class="ab-icon dashicons dashicons-external"></span>' . esc_html__( '查看 Astro 站点', 'opd-headless' ),
			'href'  => esc_url( $url ),
			'meta'  => array(
				'target' => '_blank',
				'rel'    => 'noopener noreferrer',
				'title'  => esc_attr__( '查看 Astro 站点', 'opd-headless' ),
			),
		)
	);
}
