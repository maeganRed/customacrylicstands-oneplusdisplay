<?php
/**
 * Classic metaboxes for the product fields. No block editor dependency and
 * no build step: repeatable rows and counters are handled by assets/admin.js.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'add_meta_boxes', 'opd_headless_add_metaboxes' );

function opd_headless_add_metaboxes() {
	$boxes = array(
		'facts' => __( 'A. 产品事实卡（生成器输入）', 'opd-headless' ),
		'copy'  => __( 'B. 文案字段（生成结果，可手工改）', 'opd-headless' ),
		'media' => __( 'C. 媒体（特色图 + 图库）', 'opd-headless' ),
	);

	foreach ( $boxes as $group => $title ) {
		add_meta_box(
			'opd_' . $group,
			$title,
			'opd_headless_render_metabox',
			'product',
			'normal',
			'high',
			array( 'group' => $group )
		);
	}
}

function opd_headless_render_metabox( $post, $metabox ) {
	$group  = $metabox['args']['group'];
	$fields = array_filter(
		opd_headless_get_fields(),
		function ( $def ) use ( $group ) {
			return $def['group'] === $group;
		}
	);

	wp_nonce_field( 'opd_headless_save', 'opd_headless_nonce' );

	if ( 'media' === $group ) {
		if ( ! has_post_thumbnail( $post ) ) {
			echo '<p class="opd-hint">' . esc_html__( '特色图：请在右侧“Featured image”面板设置。', 'opd-headless' ) . '</p>';
		} else {
			echo '<p class="opd-hint">' . esc_html__( '特色图：已设置，可在右侧“Featured image”面板更换。', 'opd-headless' ) . '</p>';
		}
	}

	foreach ( $fields as $key => $def ) {
		opd_headless_render_field( $key, $def, get_post_meta( $post->ID, $key, true ) );
	}
}

/** Render one field row (label + control + counter). */
function opd_headless_render_field( $key, $def, $value ) {
	$id = 'opd-field-' . $key;
	echo '<div class="opd-field">';
	echo '<label class="opd-label" for="' . esc_attr( $id ) . '">' . esc_html( $def['label'] ) . '</label>';

	if ( ! empty( $def['hint'] ) ) {
		echo '<span class="opd-hint"> ' . esc_html( $def['hint'] ) . '</span>';
	}

	if ( 'repeatable' === $def['control'] ) {
		opd_headless_render_repeatable( $key, $def, $value );
	} elseif ( 'gallery' === $def['control'] ) {
		$ids = is_array( $value ) ? implode( ',', array_map( 'intval', $value ) ) : '';
		echo '<input type="hidden" id="' . esc_attr( $id ) . '" name="opd_fields[' . esc_attr( $key ) . ']" value="' . esc_attr( $ids ) . '" class="opd-gallery-input" />';
		echo '<button type="button" class="button opd-gallery-pick">' . esc_html__( '选择图片', 'opd-headless' ) . '</button>';
		echo '<div class="opd-gallery-thumbs"></div>';
	} else {
		$counter_attr = '';
		if ( ! empty( $def['counter'] ) ) {
			$counter_attr = sprintf(
				' data-count="%s" data-min="%d" data-max="%d"',
				esc_attr( $def['counter']['mode'] ),
				(int) $def['counter']['min'],
				(int) $def['counter']['max']
			);
		}
		$name = 'opd_fields[' . $key . ']';
		if ( 'textarea' === $def['control'] ) {
			echo '<textarea id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" rows="4" class="large-text"' . $counter_attr . '>' . esc_textarea( $value ) . '</textarea>';
		} else {
			echo '<input type="text" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '" class="large-text"' . $counter_attr . ' />';
		}
	}

	echo '</div>';
}

/** An empty item for a repeatable field. */
function opd_headless_empty_row( $def ) {
	if ( 'object' !== $def['item_type'] ) {
		return '';
	}
	$row = array();
	foreach ( $def['item_fields'] as $subkey => $subdef ) {
		$row[ $subkey ] = '';
	}
	return $row;
}

/** Render the whole repeatable block with rows, add button and row template. */
function opd_headless_render_repeatable( $key, $def, $value ) {
	$rows = is_array( $value ) ? array_values( $value ) : array();
	$min  = isset( $def['min'] ) ? (int) $def['min'] : 0;
	$max  = isset( $def['max'] ) ? (int) $def['max'] : 0;

	while ( count( $rows ) < $min ) {
		$rows[] = opd_headless_empty_row( $def );
	}

	echo '<div class="opd-repeatable" data-key="' . esc_attr( $key ) . '" data-min="' . (int) $min . '" data-max="' . (int) $max . '">';
	echo '<div class="opd-rows">';
	foreach ( $rows as $index => $row ) {
		opd_headless_render_row( $key, $def, $index, $row );
	}
	echo '</div>';
	echo '<button type="button" class="button opd-add-row">+ ' . esc_html__( 'Add row', 'opd-headless' ) . '</button>';

	echo '<template class="opd-row-template">';
	opd_headless_render_row( $key, $def, '__INDEX__', opd_headless_empty_row( $def ) );
	echo '</template>';
	echo '</div>';
}

/** Render one repeatable row. __INDEX__ is replaced by JS when cloned. */
function opd_headless_render_row( $key, $def, $index, $row ) {
	$counter_attr = '';
	if ( ! empty( $def['counter'] ) ) {
		$counter_attr = sprintf(
			' data-count="%s" data-min="%d" data-max="%d"',
			esc_attr( $def['counter']['mode'] ),
			(int) $def['counter']['min'],
			(int) $def['counter']['max']
		);
	}

	echo '<div class="opd-row">';
	echo '<div class="opd-row-index">' . ( is_numeric( $index ) ? ( (int) $index + 1 ) : '+' ) . '</div>';
	echo '<div class="opd-row-fields">';

	if ( 'object' === $def['item_type'] ) {
		foreach ( $def['item_fields'] as $subkey => $subdef ) {
			$name = 'opd_fields[' . $key . '][' . $index . '][' . $subkey . ']';
			$val  = is_array( $row ) && isset( $row[ $subkey ] ) ? $row[ $subkey ] : '';
			echo '<div class="opd-subfield">';
			echo '<span class="opd-sublabel">' . esc_html( $subdef['label'] ) . '</span>';
			if ( 'textarea' === $subdef['control'] ) {
				echo '<textarea name="' . esc_attr( $name ) . '" rows="2" class="large-text"' . $counter_attr . '>' . esc_textarea( $val ) . '</textarea>';
			} else {
				echo '<input type="text" name="' . esc_attr( $name ) . '" value="' . esc_attr( $val ) . '" class="large-text"' . $counter_attr . ' />';
			}
			echo '</div>';
		}
	} else {
		$name = 'opd_fields[' . $key . '][' . $index . ']';
		echo '<input type="text" name="' . esc_attr( $name ) . '" value="' . esc_attr( $row ) . '" class="large-text"' . $counter_attr . ' />';
	}

	echo '</div>';
	echo '<button type="button" class="button opd-remove-row" aria-label="' . esc_attr__( 'Remove row', 'opd-headless' ) . '">&times;</button>';
	echo '</div>';
}

add_action( 'save_post_product', 'opd_headless_save_product' );

function opd_headless_save_product( $post_id ) {
	if ( ! isset( $_POST['opd_headless_nonce'] ) ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['opd_headless_nonce'] ) ), 'opd_headless_save' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$submitted = isset( $_POST['opd_fields'] ) && is_array( $_POST['opd_fields'] )
		? wp_unslash( $_POST['opd_fields'] )
		: array();

	foreach ( opd_headless_get_fields() as $key => $def ) {
		if ( ! array_key_exists( $key, $submitted ) ) {
			continue;
		}
		$value = $submitted[ $key ];

		if ( 'gallery' === $def['control'] ) {
			$value = array_filter( array_map( 'intval', explode( ',', (string) $value ) ) );
		}

		update_post_meta( $post_id, $key, opd_headless_sanitize_field( $key, $value ) );
	}
}

add_action( 'admin_enqueue_scripts', 'opd_headless_enqueue_admin_assets' );

function opd_headless_enqueue_admin_assets( $hook_suffix ) {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || 'product' !== $screen->post_type || 'post' !== $screen->base ) {
		return;
	}

	wp_enqueue_media();
	wp_enqueue_style(
		'opd-headless-admin',
		OPD_HEADLESS_URL . 'assets/admin.css',
		array(),
		OPD_HEADLESS_VERSION
	);
	wp_enqueue_script(
		'opd-headless-admin',
		OPD_HEADLESS_URL . 'assets/admin.js',
		array( 'media-editor' ),
		OPD_HEADLESS_VERSION,
		true
	);
}
