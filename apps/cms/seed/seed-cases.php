<?php
/**
 * Seed case studies from src/data/cases.ts (via data/cases.json).
 *
 *   wp --path=/var/www/opd-wp --allow-root eval-file apps/cms/seed/seed-cases.php
 *
 * Idempotent: cases are matched by slug. Re-running updates in place and
 * never creates duplicates. Images are not seeded - the media library is empty.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit( 1 );
}

/** Flatten one ContentSection into editor-friendly text. */
function opd_seed_case_section( $section ) {
	$lines = array( $section['heading'] );
	foreach ( $section['paragraphs'] as $paragraph ) {
		$lines[] = $paragraph;
	}
	if ( ! empty( $section['bullets'] ) ) {
		foreach ( $section['bullets'] as $bullet ) {
			$lines[] = '- ' . $bullet;
		}
	}
	return implode( "\n", $lines );
}

$data = json_decode( file_get_contents( __DIR__ . '/data/cases.json' ), true );
if ( ! is_array( $data ) ) {
	echo "ERROR: cannot read data/cases.json\n";
	exit( 1 );
}

$seeded = array();

foreach ( $data as $case ) {
	$sections = isset( $case['body'] ) ? $case['body'] : array();
	$last     = count( $sections ) - 1;

	$challenge = $last >= 0 ? opd_seed_case_section( $sections[0] ) : '';
	$middle    = array();
	for ( $i = 1; $i < $last; $i += 1 ) {
		$middle[] = opd_seed_case_section( $sections[ $i ] );
	}
	$work   = implode( "\n\n", $middle );
	$result = $last > 0 ? opd_seed_case_section( $sections[ $last ] ) : '';

	$existing = get_page_by_path( $case['slug'], OBJECT, 'case_study' );
	$postarr  = array(
		'post_type'    => 'case_study',
		'post_status'  => 'publish',
		'post_title'   => $case['title'],
		'post_name'    => $case['slug'],
		'post_excerpt' => $case['description'],
		'post_content' => '',
	);
	if ( $existing ) {
		$postarr['ID'] = $existing->ID;
		$post_id       = wp_update_post( $postarr, true );
	} else {
		$post_id = wp_insert_post( $postarr, true );
	}

	if ( is_wp_error( $post_id ) ) {
		echo 'ERROR ' . $case['slug'] . ': ' . $post_id->get_error_message() . "\n";
		continue;
	}

	$meta = array(
		'opd_case_country'     => $case['country'],
		'opd_case_client'      => $case['company'],
		'opd_case_industry'    => $case['industry'],
		'opd_case_year'        => $case['year'],
		'opd_case_volume'      => $case['volume'],
		'opd_case_featured'    => ! empty( $case['featured'] ) ? '1' : '0',
		'opd_case_description' => $case['description'],
		'opd_case_challenge'   => $challenge,
		'opd_case_work'        => $work,
		'opd_case_result'      => $result,
		'opd_case_metrics'     => isset( $case['results'] ) ? $case['results'] : array(),
		'opd_case_quote'       => isset( $case['quote'] ) ? $case['quote'] : '',
		'opd_case_quote_by'    => isset( $case['quoteBy'] ) ? $case['quoteBy'] : '',
		'opd_case_gallery'     => array(),
	);

	foreach ( $meta as $key => $value ) {
		update_post_meta( $post_id, $key, $value );
	}

	$seeded[] = $post_id;
}

echo 'Case studies seeded: ' . count( $seeded ) . ' (' . implode( ', ', $seeded ) . ")\n";
