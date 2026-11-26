<?php
/**
 * Seed news articles into the built-in `post` type from src/data/news.ts
 * (via data/news.json).
 *
 *   wp --path=/var/www/opd-wp --allow-root eval-file apps/cms/seed/seed-news.php
 *
 * Idempotent: articles are matched by slug. Categories are created by name,
 * tags and related products are left empty. Images are not seeded.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit( 1 );
}

/** Render ContentSection[] as classic-editor HTML. */
function opd_seed_news_content( $sections ) {
	$html = array();
	foreach ( $sections as $section ) {
		$html[] = '<h2>' . htmlspecialchars( $section['heading'], ENT_NOQUOTES, 'UTF-8' ) . '</h2>';
		foreach ( $section['paragraphs'] as $paragraph ) {
			$html[] = '<p>' . htmlspecialchars( $paragraph, ENT_NOQUOTES, 'UTF-8' ) . '</p>';
		}
		if ( ! empty( $section['bullets'] ) ) {
			$html[] = '<ul>';
			foreach ( $section['bullets'] as $bullet ) {
				$html[] = '<li>' . htmlspecialchars( $bullet, ENT_NOQUOTES, 'UTF-8' ) . '</li>';
			}
			$html[] = '</ul>';
		}
	}
	return implode( "\n", $html );
}

/** Return the category term ID, creating the term if needed. */
function opd_seed_news_category( $name ) {
	$term = get_term_by( 'name', $name, 'category' );
	if ( $term ) {
		return (int) $term->term_id;
	}
	$result = wp_insert_term( $name, 'category', array( 'description' => '' ) );
	return is_wp_error( $result ) ? 0 : (int) $result['term_id'];
}

$data = json_decode( file_get_contents( __DIR__ . '/data/news.json' ), true );
if ( ! is_array( $data ) ) {
	echo "ERROR: cannot read data/news.json\n";
	exit( 1 );
}

$seeded = array();

foreach ( $data as $article ) {
	$existing = get_page_by_path( $article['slug'], OBJECT, 'post' );
	$postarr  = array(
		'post_type'     => 'post',
		'post_status'   => 'publish',
		'post_title'    => $article['title'],
		'post_name'     => $article['slug'],
		'post_excerpt'  => $article['excerpt'],
		'post_content'  => opd_seed_news_content( isset( $article['body'] ) ? $article['body'] : array() ),
		'post_date'     => $article['date'] . ' 00:00:00',
		'post_date_gmt' => get_gmt_from_date( $article['date'] . ' 00:00:00' ),
	);
	if ( ! empty( $article['updated'] ) ) {
		$postarr['post_modified']     = $article['updated'] . ' 00:00:00';
		$postarr['post_modified_gmt'] = get_gmt_from_date( $article['updated'] . ' 00:00:00' );
	}
	if ( $existing ) {
		$postarr['ID'] = $existing->ID;
		$post_id       = wp_update_post( $postarr, true );
	} else {
		$post_id = wp_insert_post( $postarr, true );
	}

	if ( is_wp_error( $post_id ) ) {
		echo 'ERROR ' . $article['slug'] . ': ' . $post_id->get_error_message() . "\n";
		continue;
	}

	$category_id = opd_seed_news_category( $article['category'] );
	if ( $category_id ) {
		wp_set_post_categories( $post_id, array( $category_id ), false );
	}

	update_post_meta( $post_id, 'opd_news_author', isset( $article['author'] ) ? $article['author'] : '' );
	update_post_meta( $post_id, 'opd_news_read_minutes', isset( $article['readMinutes'] ) ? (string) $article['readMinutes'] : '' );
	update_post_meta( $post_id, 'opd_news_related_products', array() );

	$seeded[] = $post_id;
}

echo 'News posts seeded: ' . count( $seeded ) . ' (' . implode( ', ', $seeded ) . ")\n";
