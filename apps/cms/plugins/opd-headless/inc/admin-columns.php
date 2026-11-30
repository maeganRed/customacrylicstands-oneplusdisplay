<?php
/**
 * Featured-image column on the admin list tables.
 *
 * The headless theme is intentionally minimal, so the plugin enables post
 * thumbnails itself. Product, case study and post lists then show the image
 * directly after the bulk-action checkbox, which is how editors pick a record
 * without opening it.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The theme may not declare thumbnail support. Registering on
 * `after_setup_theme` adds the feature without depending on the theme's own
 * setup callback.
 */
add_action( 'after_setup_theme', 'opd_headless_enable_post_thumbnails' );

function opd_headless_enable_post_thumbnails() {
	add_theme_support( 'post-thumbnails' );
}

add_filter( 'manage_product_posts_columns', 'opd_headless_add_thumbnail_column' );
add_filter( 'manage_case_study_posts_columns', 'opd_headless_add_thumbnail_column' );
add_filter( 'manage_post_posts_columns', 'opd_headless_add_thumbnail_column' );

function opd_headless_add_thumbnail_column( $columns ) {
	$with_thumb = array();

	foreach ( $columns as $key => $label ) {
		$with_thumb[ $key ] = $label;

		if ( 'cb' === $key ) {
			$with_thumb['opd_thumb'] = __( 'Image', 'opd-headless' );
		}
	}

	return $with_thumb;
}

add_action( 'manage_product_posts_custom_column', 'opd_headless_render_thumbnail_column', 10, 2 );
add_action( 'manage_case_study_posts_custom_column', 'opd_headless_render_thumbnail_column', 10, 2 );
add_action( 'manage_post_posts_custom_column', 'opd_headless_render_thumbnail_column', 10, 2 );

function opd_headless_render_thumbnail_column( $column, $post_id ) {
	if ( 'opd_thumb' !== $column ) {
		return;
	}

	if ( has_post_thumbnail( $post_id ) ) {
		echo get_the_post_thumbnail(
			$post_id,
			'thumbnail',
			array(
				'style' => 'width:60px;height:60px;object-fit:cover;border-radius:2px;border:1px solid #dcdcde;display:block;',
			)
		);
		return;
	}

	echo '<span class="opd-thumb-placeholder" aria-hidden="true">&mdash;</span>';
}

/** Video list: show the parsed ID and the effective publish date at a glance. */
add_filter( 'manage_video_posts_columns', 'opd_headless_add_video_columns' );

function opd_headless_add_video_columns( $columns ) {
	$columns['opd_video_id']   = __( 'YouTube ID', 'opd-headless' );
	$columns['opd_video_date'] = __( '发布日期', 'opd-headless' );
	return $columns;
}

add_action( 'manage_video_posts_custom_column', 'opd_headless_render_video_columns', 10, 2 );

function opd_headless_render_video_columns( $column, $post_id ) {
	if ( 'opd_video_id' === $column ) {
		echo '<code>' . esc_html( (string) get_post_meta( $post_id, 'opd_video_id', true ) ) . '</code>';
	} elseif ( 'opd_video_date' === $column ) {
		$date = (string) get_post_meta( $post_id, 'opd_video_date', true );
		echo esc_html( '' !== $date ? $date : get_the_date( 'Y-m-d', $post_id ) );
	}
}

/**
 * Keep the column at image width so the list table keeps its proportions.
 */
add_action( 'admin_head', 'opd_headless_thumbnail_column_css' );

function opd_headless_thumbnail_column_css() {
	$screen = get_current_screen();

	if ( ! $screen || ! in_array( $screen->post_type, array( 'product', 'case_study', 'post' ), true ) ) {
		return;
	}
	?>
	<style>
		.fixed .column-opd_thumb {
			width: 70px;
		}
		.opd-thumb-placeholder {
			color: #a7aaad;
		}
	</style>
	<?php
}
