<?php
/**
 * Classic metaboxes for products, case studies and news posts.
 * No build step: repeatable rows, counters and the media picker live in
 * assets/admin.js and work for every post type registered here.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'add_meta_boxes', 'opd_headless_add_metaboxes' );

function opd_headless_add_metaboxes() {
	/* `custom-fields` support is needed for REST meta, but the core box would
	   add a second editing surface next to the two video inputs. */
	remove_meta_box( 'postcustom', 'video', 'normal' );

	$boxes = array(
		'product'    => array(
			'facts' => __( 'A. 产品事实卡（生成器输入）', 'opd-headless' ),
			'copy'  => __( 'B. 文案字段（生成结果，可手工改）', 'opd-headless' ),
			'ai'    => __( 'AI 文案（生成 / 转化）', 'opd-headless' ),
			'media' => __( 'C. 图库', 'opd-headless' ),
		),
		'case_study' => array(
			'seo'   => __( 'SEO 标题（<title>）', 'opd-headless' ),
			'card'  => __( 'A. 案例卡片信息', 'opd-headless' ),
			'story' => __( 'B. 案例正文', 'opd-headless' ),
			'media' => __( 'C. 图库', 'opd-headless' ),
		),
		'post'       => array(
			'seo'  => __( 'SEO 标题（<title>）', 'opd-headless' ),
			'news' => __( 'News fields（作者 / 阅读时长 / 相关产品）', 'opd-headless' ),
		),
		'video'      => array(
			'video' => __( '视频信息（YouTube 链接 / 发布日期）', 'opd-headless' ),
		),
	);

	foreach ( $boxes as $post_type => $groups ) {
		foreach ( $groups as $group => $title ) {
			add_meta_box(
				'opd_' . $post_type . '_' . $group,
				$title,
				'opd_headless_render_metabox',
				$post_type,
				'normal',
				'high',
				array(
					'group'     => $group,
					'post_type' => $post_type,
				)
			);
		}
	}
}

/** Pick the field registry that belongs to this post type. */
function opd_headless_fields_for_post_type( $post_type ) {
	if ( 'case_study' === $post_type ) {
		return opd_headless_get_case_fields();
	}
	if ( 'post' === $post_type ) {
		return opd_headless_get_post_fields();
	}
	if ( 'video' === $post_type ) {
		return opd_headless_get_video_fields();
	}
	return opd_headless_get_fields();
}

function opd_headless_render_metabox( $post, $metabox ) {
	$group     = $metabox['args']['group'];
	$post_type = $metabox['args']['post_type'];
	$fields    = array_filter(
		opd_headless_fields_for_post_type( $post_type ),
		function ( $def ) use ( $group ) {
			return $def['group'] === $group;
		}
	);

	wp_nonce_field( 'opd_headless_save', 'opd_headless_nonce' );

	if ( 'facts' === $group ) {
		opd_headless_render_facts_metabox( $post );
		return;
	}

	if ( 'ai' === $group ) {
		opd_headless_render_ai_metabox( $post );
		return;
	}

	foreach ( $fields as $key => $def ) {
		/* Derived fields are exposed over REST but have no editor input. */
		if ( ! empty( $def['hidden'] ) ) {
			continue;
		}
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
		$ids      = is_array( $value ) ? array_values( array_map( 'intval', $value ) ) : array();
		$id_list  = implode( ',', $ids );
		echo '<input type="hidden" id="' . esc_attr( $id ) . '" name="opd_fields[' . esc_attr( $key ) . ']" value="' . esc_attr( $id_list ) . '" class="opd-gallery-input" />';
		echo '<button type="button" class="button opd-gallery-pick">' . esc_html__( '选择图片', 'opd-headless' ) . '</button>';
		echo '<div class="opd-gallery-thumbs">';
		foreach ( $ids as $attachment_id ) {
			$thumb = wp_get_attachment_image( $attachment_id, 'thumbnail', false, array( 'class' => 'opd-gallery-thumb' ) );
			echo '<div class="opd-gallery-item" data-id="' . (int) $attachment_id . '">';
			echo $thumb; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- wp_get_attachment_image() is escaped.
			echo '<button type="button" class="opd-gallery-move" data-dir="up" title="' . esc_attr__( 'Move up', 'opd-headless' ) . '">&uarr;</button>';
			echo '<button type="button" class="opd-gallery-move" data-dir="down" title="' . esc_attr__( 'Move down', 'opd-headless' ) . '">&darr;</button>';
			echo '<button type="button" class="opd-gallery-remove" title="' . esc_attr__( 'Remove', 'opd-headless' ) . '">&times;</button>';
			echo '</div>';
		}
		echo '</div>';
	} elseif ( 'product_multi' === $def['control'] ) {
		$selected = is_array( $value ) ? array_map( 'intval', $value ) : array();
		echo '<select id="' . esc_attr( $id ) . '" name="opd_fields[' . esc_attr( $key ) . '][]" multiple size="8" class="opd-product-select">';
		$products = get_posts(
			array(
				'post_type'      => 'product',
				'post_status'    => 'publish',
				'numberposts'    => -1,
				'orderby'        => 'title',
				'order'          => 'ASC',
				'suppress_filters' => false,
			)
		);
		foreach ( $products as $product ) {
			$chosen = in_array( $product->ID, $selected, true ) ? ' selected="selected"' : '';
			echo '<option value="' . (int) $product->ID . '"' . $chosen . '>' . esc_html( get_the_title( $product ) ) . '</option>';
		}
		echo '</select>';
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
		if ( 'checkbox' === $def['control'] ) {
			echo '<input type="hidden" name="' . esc_attr( $name ) . '" value="0" />';
			echo '<input type="checkbox" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="1"' . checked( '1', (string) $value, false ) . ' />';
		} elseif ( 'number' === $def['control'] ) {
			echo '<input type="number" min="1" max="60" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '" class="small-text"' . $counter_attr . ' />';
		} elseif ( 'textarea' === $def['control'] ) {
			echo '<textarea id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" rows="4" class="large-text"' . $counter_attr . '>' . esc_textarea( $value ) . '</textarea>';
		} else {
			echo '<input type="text" id="' . esc_attr( $id ) . '" name="' . esc_attr( $name ) . '" value="' . esc_attr( $value ) . '" class="large-text"' . $counter_attr . ' />';
		}
	}

	echo '</div>';
}

/** One monospace fact-card textarea; legacy products fall back to their 8 fields. */
function opd_headless_render_facts_metabox( $post ) {
	$block = opd_pc_facts_block_for( $post->ID );
	echo '<div class="opd-field">';
	echo '<label class="opd-label" for="opd-field-opd_facts_block">' . esc_html__( '事实卡（8 行，标签: 值）', 'opd-headless' ) . '</label>';
	echo '<span class="opd-hint">' . esc_html__( '固定格式，顺序固定；「转化为详情页提示词」会自动解析并逐字段保存。', 'opd-headless' ) . '</span>';
	echo '<textarea id="opd-field-opd_facts_block" name="opd_fields[opd_facts_block]" rows="10" class="large-text opd-facts-block">' . esc_textarea( $block ) . '</textarea>';
	echo '</div>';
}

/** AI prompt / parse / apply panel. All interaction lives in assets/admin.js. */
function opd_headless_render_ai_metabox( $post ) {
	$ai_values = array();
	foreach ( opd_pc_ai_state_keys() as $key ) {
		$ai_values[ $key ] = get_post_meta( $post->ID, $key, true );
	}
	$saved_at = get_post_meta( $post->ID, 'opd_ai_saved_at', true );

	echo '<div class="opd-ai" id="opd-ai">';

	echo '<div class="opd-ai-block">';
	echo '<p class="opd-ai-note">' . esc_html__( '① 填一句你对这个产品的理解（可选），点生成，复制后连同产品照片发给网页版 AI。', 'opd-headless' ) . '</p>';
	echo '<label class="opd-label" for="opd-ai-brief">' . esc_html__( '我对这个产品的理解 / 描述（可选）', 'opd-headless' ) . '</label>';
	echo '<textarea id="opd-ai-brief" name="opd_ai_fields[opd_ai_brief]" class="large-text opd-ai-brief" rows="4" placeholder="' . esc_attr__( '例如：亚克力打火机展示柜，五层托盘，前门可上锁，主要卖烟店和便利店', 'opd-headless' ) . '">' . esc_textarea( $ai_values['opd_ai_brief'] ) . '</textarea>';
	echo '<p class="opd-ai-actions">';
	echo '<button type="button" class="button opd-ai-facts-prompt">' . esc_html__( '生成事实卡提示词', 'opd-headless' ) . '</button> ';
	echo '<button type="button" class="button opd-ai-facts-copy" disabled>' . esc_html__( '复制', 'opd-headless' ) . '</button>';
	echo '</p>';
	echo '<textarea class="large-text opd-ai-facts-prompt-output" name="opd_ai_fields[opd_ai_facts_prompt]" rows="10" readonly aria-label="' . esc_attr__( '事实卡提示词', 'opd-headless' ) . '">' . esc_textarea( $ai_values['opd_ai_facts_prompt'] ) . '</textarea>';
	echo '</div>';

	echo '<div class="opd-ai-block">';
	echo '<p class="opd-ai-note">' . esc_html__( '② 把 AI 返回的事实卡粘到上面的输入框，点这里：自动保存事实卡并生成完整详情页提示词。', 'opd-headless' ) . '</p>';
	echo '<p class="opd-ai-actions">';
	echo '<button type="button" class="button opd-ai-convert">' . esc_html__( '转化为详情页文案生成提示词', 'opd-headless' ) . '</button> ';
	echo '<button type="button" class="button opd-ai-copy" disabled>' . esc_html__( '复制', 'opd-headless' ) . '</button>';
	echo '</p>';
	echo '<textarea class="large-text opd-ai-prompt-output" name="opd_ai_fields[opd_ai_detail_prompt]" rows="12" readonly aria-label="' . esc_attr__( '详情页提示词', 'opd-headless' ) . '">' . esc_textarea( $ai_values['opd_ai_detail_prompt'] ) . '</textarea>';
	echo '</div>';

	echo '<div class="opd-ai-block">';
	echo '<label class="opd-label" for="opd-ai-raw">' . esc_html__( '③ 粘贴 AI 返回的 JSON', 'opd-headless' ) . '</label>';
	echo '<textarea id="opd-ai-raw" name="opd_ai_fields[opd_ai_raw]" class="large-text opd-ai-raw" rows="8">' . esc_textarea( $ai_values['opd_ai_raw'] ) . '</textarea>';
	echo '<p class="opd-ai-actions"><button type="button" class="button opd-ai-parse">' . esc_html__( '解析', 'opd-headless' ) . '</button></p>';
	echo '<div class="opd-ai-preview" hidden>';
	echo '<table class="opd-ai-table"><thead><tr><th>' . esc_html__( '字段', 'opd-headless' ) . '</th><th>' . esc_html__( '新值', 'opd-headless' ) . '</th><th>' . esc_html__( '字数 / 条数', 'opd-headless' ) . '</th></tr></thead><tbody></tbody></table>';
	echo '<div class="opd-ai-errors" hidden></div>';
	echo '<div class="opd-ai-soft-errors" hidden></div>';
	echo '<div class="opd-ai-warnings" hidden></div>';
	echo '<p class="opd-ai-actions"><button type="button" class="button button-primary opd-ai-apply">' . esc_html__( '应用到字段', 'opd-headless' ) . '</button></p>';
	echo '</div>';
	echo '</div>';

	$saved_label = $saved_at
		? sprintf( __( '上次自动保存：%s', 'opd-headless' ), $saved_at )
		: __( '尚未自动保存', 'opd-headless' );
	echo '<p class="opd-ai-saved-at" aria-live="polite">' . esc_html( $saved_label ) . '</p>';
	echo '<div class="opd-ai-status" aria-live="polite"></div>';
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

/* One shared save handler for all three post types. */
add_action( 'save_post_product', 'opd_headless_save_fields' );
add_action( 'save_post_case_study', 'opd_headless_save_fields' );
add_action( 'save_post_post', 'opd_headless_save_fields' );
add_action( 'save_post_video', 'opd_headless_save_fields' );

function opd_headless_save_fields( $post_id ) {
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

	foreach ( opd_headless_fields_for_post_type( get_post_type( $post_id ) ) as $key => $def ) {
		if ( ! array_key_exists( $key, $submitted ) ) {
			continue;
		}
		$value = $submitted[ $key ];

		if ( 'gallery' === $def['control'] ) {
			$value = array_filter( array_map( 'intval', explode( ',', (string) $value ) ) );
		}

		update_post_meta( $post_id, $key, opd_headless_sanitize_field( $key, $value ) );
	}

	// Keep the 8 fact fields in sync when the single textarea was edited and
	// the post was saved with Update. The dedicated /facts endpoint does the
	// same parse + save when the user clicks "转化为详情页文案生成提示词".
	if ( 'product' === get_post_type( $post_id ) && array_key_exists( 'opd_facts_block', $submitted ) ) {
		$parsed = opd_pc_parse_facts_block( $submitted['opd_facts_block'] );
		if ( $parsed['ok'] ) {
			foreach ( $parsed['fields'] as $key => $value ) {
				update_post_meta( $post_id, $key, $value );
			}
		}
	}

	// AI panel history is a separate, plain-meta record: it is not part of
	// opd_fields[] and never passes through the word-count field registry.
	if ( 'product' === get_post_type( $post_id )
		&& isset( $_POST['opd_ai_fields'] )
		&& is_array( $_POST['opd_ai_fields'] ) ) {
		$ai_state = array();
		foreach ( opd_pc_ai_state_keys() as $ai_key ) {
			if ( array_key_exists( $ai_key, $_POST['opd_ai_fields'] ) ) {
				$ai_state[ $ai_key ] = wp_unslash( $_POST['opd_ai_fields'][ $ai_key ] );
			}
		}
		if ( $ai_state ) {
			opd_pc_save_ai_state( $post_id, $ai_state );
		}
	}
}

/** A video without a URL has no thumbnail and is skipped by the front end. */
add_action( 'admin_notices', 'opd_headless_video_url_notice' );

function opd_headless_video_url_notice() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || 'post' !== $screen->base || 'video' !== $screen->post_type ) {
		return;
	}
	if ( '' !== (string) get_post_meta( (int) get_the_ID(), 'opd_video_url', true ) ) {
		return;
	}
	echo '<div class="notice notice-warning"><p>' . esc_html__( '请填写 YouTube 链接；留空的视频不会出现在前台列表中。', 'opd-headless' ) . '</p></div>';
}

add_action( 'admin_enqueue_scripts', 'opd_headless_enqueue_admin_assets' );

/** Cache-busting version: plugin version + the asset's last edit time. */
function opd_headless_asset_version( $relative_path ) {
	$file = OPD_HEADLESS_DIR . $relative_path;
	return file_exists( $file ) ? OPD_HEADLESS_VERSION . '.' . filemtime( $file ) : OPD_HEADLESS_VERSION;
}

function opd_headless_enqueue_admin_assets( $hook_suffix ) {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || 'post' !== $screen->base ) {
		return;
	}
	if ( ! in_array( $screen->post_type, array( 'product', 'case_study', 'post', 'video' ), true ) ) {
		return;
	}

	wp_enqueue_media();
	wp_enqueue_style(
		'opd-headless-admin',
		OPD_HEADLESS_URL . 'assets/admin.css',
		array(),
		opd_headless_asset_version( 'assets/admin.css' )
	);
	wp_enqueue_script(
		'opd-headless-admin',
		OPD_HEADLESS_URL . 'assets/admin.js',
		array( 'media-editor' ),
		opd_headless_asset_version( 'assets/admin.js' ),
		true
	);

	wp_localize_script(
		'opd-headless-admin',
		'opdCopyCfg',
		array(
			'restUrl' => rest_url(),
			'nonce'   => wp_create_nonce( 'wp_rest' ),
			'postId'  => (int) get_the_ID(),
			'fields'  => opd_pc_preview_fields(),
		)
	);
}
