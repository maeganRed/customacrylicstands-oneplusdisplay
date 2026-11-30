<?php
/**
 * Custom post types and taxonomies.
 *
 * Slugs deliberately mirror the ones in src/data/ so a record in WordPress
 * maps straight onto a record in the Astro catalogue. The final public URL
 * (/pop-retail-displays/<slug>/) is produced by Astro, not by WordPress.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'init', 'opd_headless_register_content_types' );

function opd_headless_register_content_types() {
	register_post_type(
		'product',
		array(
			'labels'       => array(
				'name'          => __( 'Products', 'opd-headless' ),
				'singular_name' => __( 'Product', 'opd-headless' ),
				'add_new'       => __( 'Add Product', 'opd-headless' ),
				'add_new_item'  => __( 'Add New Product', 'opd-headless' ),
				'edit_item'     => __( 'Edit Product', 'opd-headless' ),
				'all_items'     => __( 'All Products', 'opd-headless' ),
			),
			'public'       => true,
			'has_archive'  => false,
			'show_ui'      => true,
			'show_in_menu' => true,
			'menu_position' => 20,
			'menu_icon'    => 'dashicons-products',
			// No editor: the rich-text box is unused for products and only
			// wasted space. Existing post_content stays untouched in the DB.
			'supports'     => array( 'title', 'thumbnail', 'excerpt', 'revisions', 'custom-fields' ),
			'show_in_rest' => true,
			'rest_base'    => 'product',
			'rewrite'      => array( 'slug' => 'product', 'with_front' => false ),
		)
	);

	register_post_type(
		'case_study',
		array(
			'labels'       => array(
				'name'          => __( 'Case Studies', 'opd-headless' ),
				'singular_name' => __( 'Case Study', 'opd-headless' ),
				'add_new'       => __( 'Add Case Study', 'opd-headless' ),
				'add_new_item'  => __( 'Add New Case Study', 'opd-headless' ),
				'edit_item'     => __( 'Edit Case Study', 'opd-headless' ),
				'all_items'     => __( 'All Case Studies', 'opd-headless' ),
			),
			'public'       => true,
			'has_archive'  => false,
			'show_ui'      => true,
			'show_in_menu' => true,
			'menu_position' => 21,
			'menu_icon'    => 'dashicons-portfolio',
			'supports'     => array( 'title', 'editor', 'thumbnail', 'excerpt', 'revisions', 'custom-fields' ),
			'show_in_rest' => true,
			'rest_base'    => 'case_study',
			'rewrite'      => array( 'slug' => 'case-study', 'with_front' => false ),
		)
	);

	register_post_type(
		'video',
		array(
			'labels'       => array(
				'name'          => __( 'Videos', 'opd-headless' ),
				'singular_name' => __( 'Video', 'opd-headless' ),
				'add_new'       => __( 'Add Video', 'opd-headless' ),
				'add_new_item'  => __( 'Add New Video', 'opd-headless' ),
				'edit_item'     => __( 'Edit Video', 'opd-headless' ),
				'all_items'     => __( 'All Videos', 'opd-headless' ),
			),
			'public'       => true,
			'has_archive'  => false,
			'show_ui'      => true,
			'show_in_menu' => true,
			'menu_position' => 22,
			'menu_icon'    => 'dashicons-video-alt3',
			/* No editor: editors only paste a link and a date. `custom-fields`
			   is required for register_post_meta() to appear in REST responses. */
			'supports'     => array( 'title', 'thumbnail', 'custom-fields' ),
			'show_in_rest' => true,
			'rest_base'    => 'video',
			'rewrite'      => array( 'slug' => 'video', 'with_front' => false ),
		)
	);

	register_taxonomy(
		'product_category',
		array( 'product' ),
		array(
			'labels'            => array(
				'name'          => __( 'Display Types', 'opd-headless' ),
				'singular_name' => __( 'Display Type', 'opd-headless' ),
				'all_items'     => __( 'All Display Types', 'opd-headless' ),
			),
			'hierarchical'      => true,
			'public'            => true,
			'show_ui'           => true,
			'show_in_nav_menus' => true,
			'show_admin_column' => true,
			'show_in_rest'      => true,
			'rest_base'         => 'product_category',
			'rewrite'           => array( 'slug' => 'product-category', 'with_front' => false ),
		)
	);

	register_taxonomy(
		'industry',
		array( 'product' ),
		array(
			'labels'            => array(
				'name'          => __( 'Industries', 'opd-headless' ),
				'singular_name' => __( 'Industry', 'opd-headless' ),
				'all_items'     => __( 'All Industries', 'opd-headless' ),
			),
			'hierarchical'      => true,
			'public'            => true,
			'show_ui'           => true,
			'show_in_nav_menus' => true,
			'show_admin_column' => true,
			'show_in_rest'      => true,
			'rest_base'         => 'industry',
			'rewrite'           => array( 'slug' => 'industry', 'with_front' => false ),
		)
	);
}

/**
 * REST already exposes term IDs. Add flat slug arrays as well, because the
 * Astro catalogue keys its filters by slug and should not need a second
 * request per product to resolve them.
 */
add_action( 'rest_api_init', 'opd_headless_register_rest_fields' );

function opd_headless_register_rest_fields() {
	$fields = array(
		'product_category_slugs' => 'product_category',
		'industry_slugs'         => 'industry',
	);

	foreach ( $fields as $rest_field => $taxonomy ) {
		register_rest_field(
			'product',
			$rest_field,
			array(
				'get_callback' => function ( $object ) use ( $taxonomy ) {
					$terms = get_the_terms( $object['id'], $taxonomy );
					if ( is_wp_error( $terms ) || empty( $terms ) ) {
						return array();
					}
					return array_values( wp_list_pluck( $terms, 'slug' ) );
				},
				'schema'       => array(
					'description' => __( 'Term slugs attached to this product.', 'opd-headless' ),
					'type'        => 'array',
					'items'       => array( 'type' => 'string' ),
					'context'     => array( 'view', 'edit' ),
				),
			)
		);
	}
}

/**
 * Every post type uses the classic editor. The block canvas adds nothing for
 * this site (content lives in metaboxes or plain HTML), and it hides the
 * metaboxes behind a welcome guide that gets in the editor's way.
 *
 * Only the editor is switched - show_in_rest stays untouched, so the REST
 * API for every post type keeps working.
 */
add_filter( 'use_block_editor_for_post_type', 'opd_headless_use_classic_editor', 10, 2 );

function opd_headless_use_classic_editor( $use_block_editor, $post_type ) {
	return false;
}

/* Belt and braces for existing posts: the per-post filter wins over the
   post-type filter in some admin contexts. */
add_filter( 'use_block_editor_for_post', '__return_false' );

/* No pointer / guided-tour popups on top of the clean editing screen. */
add_filter( 'get_user_option_show_wp_pointer_admin_bar', '__return_false' );
add_action( 'admin_init', 'opd_headless_disable_admin_pointers', 99 );

function opd_headless_disable_admin_pointers() {
	remove_action( 'admin_enqueue_scripts', 'wp_pointer_scripts' );
}

/**
 * The site ships two trusted SVG assets (logo / capability icon). WordPress
 * disallows SVG uploads by default; permit it for this site's own files so
 * the media library can own them too. Only administrators can upload anyway.
 */
add_filter( 'upload_mimes', 'opd_headless_allow_svg' );

function opd_headless_allow_svg( $mimes ) {
	$mimes['svg'] = 'image/svg+xml';
	return $mimes;
}
