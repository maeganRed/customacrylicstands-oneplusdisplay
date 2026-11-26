<?php
/**
 * Import the site's bundled images into the WordPress media library and link
 * them to products, case studies and news posts.
 *
 *   wp --path=/var/www/opd-wp --allow-root eval-file apps/cms/seed/seed-media.php
 *
 * Idempotent: every attachment carries `_opd_source_path` (the path relative
 * to public/images), so a re-run skips existing items. The generated
 * media-map.json is committed so production can verify the import.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit( 1 );
}

require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/media.php';

$source_dir = defined( 'OPD_MEDIA_SOURCE_DIR' )
	? OPD_MEDIA_SOURCE_DIR
	: dirname( __DIR__, 3 ) . '/public/images';

$source_dir = rtrim( str_replace( '\\', '/', $source_dir ), '/' );
if ( ! is_dir( $source_dir ) ) {
	echo "ERROR: image source directory not found: {$source_dir}\n";
	exit( 1 );
}

$allowed = array( 'webp', 'jpg', 'jpeg', 'png', 'svg' );
$map     = array();
$added   = 0;
$skipped = 0;

/** Find an attachment previously imported from this relative path. */
function opd_media_existing( $relative_path ) {
	$found = get_posts(
		array(
			'post_type'      => 'attachment',
			'post_status'    => 'inherit',
			'numberposts'    => 1,
			'fields'         => 'ids',
			'meta_key'       => '_opd_source_path',
			'meta_value'     => $relative_path,
			'suppress_filters' => false,
		)
	);
	return $found ? (int) $found[0] : 0;
}

/** Import one file and return its attachment ID. */
function opd_media_import_file( $absolute_path, $relative_path ) {
	$bits = wp_upload_bits( basename( $absolute_path ), null, file_get_contents( $absolute_path ) );
	if ( ! empty( $bits['error'] ) ) {
		echo 'ERROR import ' . $relative_path . ': ' . $bits['error'] . "\n";
		return 0;
	}

	$filetype   = wp_check_filetype( $bits['file'], null );
	$attachment = array(
		'guid'           => $bits['url'],
		'post_mime_type' => $filetype['type'],
		'post_title'     => preg_replace( '/\.[^.]+$/', '', basename( $absolute_path ) ),
		'post_status'    => 'inherit',
	);

	$attachment_id = wp_insert_attachment( $attachment, $bits['file'] );
	if ( ! $attachment_id ) {
		echo 'ERROR insert ' . $relative_path . "\n";
		return 0;
	}

	/* SVG has no raster metadata; skip generation for it. */
	if ( 'svg' !== strtolower( pathinfo( $absolute_path, PATHINFO_EXTENSION ) ) ) {
		$metadata = wp_generate_attachment_metadata( $attachment_id, $bits['file'] );
		if ( is_array( $metadata ) ) {
			wp_update_attachment_metadata( $attachment_id, $metadata );
		}
	}

	update_post_meta( $attachment_id, '_opd_source_path', $relative_path );
	return (int) $attachment_id;
}

$iterator = new RecursiveIteratorIterator(
	new RecursiveDirectoryIterator( $source_dir, FilesystemIterator::SKIP_DOTS )
);

foreach ( $iterator as $file ) {
	if ( ! $file->isFile() ) {
		continue;
	}

	$absolute = str_replace( '\\', '/', $file->getPathname() );
	$relative = ltrim( str_replace( $source_dir . '/', '', $absolute ), '/' );
	$ext      = strtolower( $file->getExtension() );

	if ( ! in_array( $ext, $allowed, true ) ) {
		continue;
	}
	/* Flat brand-tint placeholders are not photography; `- 副本` and `.bak.`
	   files are stray copies of imported renders. */
	if ( 0 === strpos( $relative, 'placeholders/' ) || false !== strpos( $relative, '副本' ) || false !== strpos( $relative, '.bak.' ) ) {
		$skipped += 1;
		continue;
	}

	$attachment_id = opd_media_existing( $relative );
	if ( ! $attachment_id ) {
		$attachment_id = opd_media_import_file( $absolute, $relative );
		if ( ! $attachment_id ) {
			continue;
		}
		$added += 1;
	}

	$map[ $relative ] = array(
		'id'  => $attachment_id,
		'url' => wp_get_attachment_url( $attachment_id ),
	);
}

ksort( $map );
file_put_contents( __DIR__ . '/media-map.json', json_encode( $map, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES ) . "\n" );

/* ------------------------------------------------------------------------- *
 * Link images to content, using the references exported from src/data.
 * ------------------------------------------------------------------------- */
$refs = json_decode( file_get_contents( __DIR__ . '/data/image-refs.json' ), true );
if ( ! is_array( $refs ) ) {
	echo "ERROR: cannot read data/image-refs.json\n";
	exit( 1 );
}

function opd_media_id_for_path( $path, $map ) {
	$relative = decode_uri_component_safe( ltrim( str_replace( '/images/', '', $path ), '/' ) );
	if ( isset( $map[ $relative ] ) ) {
		return (int) $map[ $relative ]['id'];
	}
	/* Fallback: match by filename when a path was rewritten on the server. */
	$basename = basename( $relative );
	foreach ( $map as $key => $entry ) {
		if ( basename( $key ) === $basename ) {
			return (int) $entry['id'];
		}
	}
	return 0;
}

function decode_uri_component_safe( $value ) {
	return rawurldecode( $value );
}

/** Set an attachment as featured image only when it actually changed. */
function opd_media_set_thumbnail( $post_id, $attachment_id ) {
	if ( ! $post_id || ! $attachment_id ) {
		return false;
	}
	if ( (int) get_post_thumbnail_id( $post_id ) === (int) $attachment_id ) {
		return false;
	}
	update_post_meta( $post_id, '_thumbnail_id', $attachment_id );
	return true;
}

/** Store an attachment ID list only when it changed. */
function opd_media_set_ids( $post_id, $meta_key, $ids ) {
	if ( ! $post_id ) {
		return false;
	}
	$current = get_post_meta( $post_id, $meta_key, true );
	$current = is_array( $current ) ? array_map( 'intval', $current ) : array();
	if ( $current === $ids ) {
		return false;
	}
	update_post_meta( $post_id, $meta_key, $ids );
	return true;
}

$linked = 0;

foreach ( $refs['products'] as $product ) {
	$post = get_page_by_path( $product['slug'], OBJECT, 'product' );
	if ( ! $post ) {
		continue;
	}
	$ids = array();
	foreach ( $product['images'] as $path ) {
		$id = opd_media_id_for_path( $path, $map );
		if ( $id ) {
			$ids[] = $id;
		}
	}
	$ids = array_values( array_unique( $ids ) );
	if ( $ids ) {
		$linked += (int) opd_media_set_thumbnail( $post->ID, $ids[0] );
		$linked += (int) opd_media_set_ids( $post->ID, 'opd_gallery', $ids );
	}
}

foreach ( $refs['cases'] as $case ) {
	$post = get_page_by_path( $case['slug'], OBJECT, 'case_study' );
	if ( ! $post ) {
		continue;
	}
	$id = opd_media_id_for_path( $case['image'], $map );
	if ( $id ) {
		$linked += (int) opd_media_set_thumbnail( $post->ID, $id );
		$linked += (int) opd_media_set_ids( $post->ID, 'opd_case_gallery', array( $id ) );
	}
}

foreach ( $refs['news'] as $article ) {
	$post = get_page_by_path( $article['slug'], OBJECT, 'post' );
	if ( ! $post ) {
		continue;
	}
	$id = opd_media_id_for_path( $article['image'], $map );
	if ( $id ) {
		$linked += (int) opd_media_set_thumbnail( $post->ID, $id );
	}
}

echo 'Media imported: ' . count( $map ) . ' (' . $added . ' new, ' . ( count( $map ) - $added ) . " already present)\n";
echo 'Skipped placeholders / duplicates: ' . $skipped . "\n";
echo 'Content links changed: ' . $linked . "\n";
echo 'Map written to ' . __DIR__ . "/media-map.json\n";
