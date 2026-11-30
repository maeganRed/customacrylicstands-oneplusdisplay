<?php
/**
 * Product meta registry.
 *
 * One source of truth for the field definitions: it drives register_post_meta(),
 * the REST schema, the metabox markup and the save handler. The fact-card keys
 * are inputs for the V3.1 copy generator; the copy keys are where the generated
 * result lands and may be edited by hand.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * @return array<string,array<string,mixed>> field key => definition
 */
function opd_headless_get_fields() {
	return array(
		/* ------------------------- A. 产品事实卡 ------------------------- */
		'opd_facts_block'     => array(
			'label'     => '事实卡（8 行，标签: 值）',
			'group'     => 'facts',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'hint'      => '固定格式，由「转化为详情页提示词」自动解析保存',
		),
		'opd_cn_name'         => array(
			'label'   => '中文名',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_keywords'        => array(
			'label'   => '英文关键词（2–3 个，逗号分隔）',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_buyer'           => array(
			'label'   => '卖给谁',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_look'            => array(
			'label'     => '长什么样',
			'group'     => 'facts',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
		),
		'opd_put_inside'      => array(
			'label'   => '放什么',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_special'         => array(
			'label'   => '特别的地方',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_differentiator'  => array(
			'label'   => '和同类最不一样的一点（可选）',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_objection'       => array(
			'label'   => '客户最常问的一句原话（可选）',
			'group'   => 'facts',
			'type'    => 'string',
			'control' => 'text',
		),

		/* --------------------------- B. 文案字段 -------------------------- */
		'opd_h1'              => array(
			'label'   => 'H1 标题',
			'group'   => 'copy',
			'type'    => 'string',
			'control' => 'text',
			'counter' => array( 'mode' => 'chars', 'min' => 60, 'max' => 90 ),
			'hint'    => '目标 60–90 字符',
		),
		'opd_meta_title'      => array(
			'label'   => 'Meta title',
			'group'   => 'copy',
			'type'    => 'string',
			'control' => 'text',
			'counter' => array( 'mode' => 'chars', 'min' => 0, 'max' => 60 ),
			'hint'    => '不超过 60 字符',
		),
		'opd_meta_description' => array(
			'label'     => 'Meta description',
			'group'     => 'copy',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'chars', 'min' => 120, 'max' => 165 ),
			'hint'      => '目标 120–165 字符（约 150 最佳）',
		),
		'opd_description'     => array(
			'label'     => '页面描述 description',
			'group'     => 'copy',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'words', 'min' => 40, 'max' => 120 ),
			'hint'      => '目标 40–120 词',
		),
		'opd_highlights'      => array(
			'label'      => '亮点 highlights（4 行，每行 1–6 词）',
			'group'      => 'copy',
			'type'       => 'array',
			'control'    => 'repeatable',
			'item_type'  => 'string',
			'item_label' => '亮点',
			'counter'    => array( 'mode' => 'words', 'min' => 1, 'max' => 6 ),
			'min'        => 4,
			'max'        => 4,
		),
		'opd_features'        => array(
			'label'       => '特点 features（4 组）',
			'group'       => 'copy',
			'type'        => 'array',
			'control'     => 'repeatable',
			'item_type'   => 'object',
			'item_fields' => array(
				'title'       => array( 'label' => '标题', 'control' => 'text' ),
				'description' => array( 'label' => '正文', 'control' => 'textarea' ),
			),
			'min'         => 4,
			'max'         => 4,
		),
		'opd_specs'           => array(
			'label'       => '规格 specs（10 行）',
			'group'       => 'copy',
			'type'        => 'array',
			'control'     => 'repeatable',
			'item_type'   => 'object',
			'item_fields' => array(
				'label' => array( 'label' => 'Label', 'control' => 'text' ),
				'value' => array( 'label' => 'Value', 'control' => 'text' ),
			),
			'min'         => 10,
			'max'         => 10,
		),
		'opd_spec_note'       => array(
			'label'     => '规格备注 spec note（留空则用全站默认值）',
			'group'     => 'copy',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
		),
		'opd_faqs'            => array(
			'label'       => 'FAQ（5–6 组）',
			'group'       => 'copy',
			'type'        => 'array',
			'control'     => 'repeatable',
			'item_type'   => 'object',
			'item_fields' => array(
				'question' => array( 'label' => '问题', 'control' => 'text' ),
				'answer'   => array( 'label' => '答案', 'control' => 'textarea' ),
			),
			'min'         => 5,
			'max'         => 6,
		),

		/* ----------------------------- C. 媒体 ---------------------------- */
		'opd_gallery'         => array(
			'label'     => '图库（附件 ID）',
			'group'     => 'media',
			'type'      => 'array',
			'control'   => 'gallery',
			'item_type' => 'integer',
		),
	);
}

/**
 * Case study fields. The `industry` taxonomy stays attached to `product`
 * only, so the industry name here is a plain text field - no duplication.
 */
function opd_headless_get_case_fields() {
	return array(
		'opd_meta_title'       => array(
			'label'   => 'SEO 标题（<title>，留空则用正文标题）',
			'group'   => 'seo',
			'type'    => 'string',
			'control' => 'text',
			'hint'    => '建议 ≤ 60 字符（不含 | One Plus Display）',
		),
		'opd_case_country'     => array(
			'label'   => '国家 / 市场',
			'group'   => 'card',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_case_client'      => array(
			'label'   => '客户名',
			'group'   => 'card',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_case_industry'    => array(
			'label'   => '所属行业（文本；industry 分类法只用于产品）',
			'group'   => 'card',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_case_year'        => array(
			'label'   => '年份',
			'group'   => 'card',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_case_volume'      => array(
			'label'   => '交付数量',
			'group'   => 'card',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_case_featured'    => array(
			'label'   => '在首页案例网格展示',
			'group'   => 'card',
			'type'    => 'string',
			'control' => 'checkbox',
		),
		'opd_case_description' => array(
			'label'     => '卡片摘要 description',
			'group'     => 'card',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'words', 'min' => 0, 'max' => 0 ),
		),
		'opd_case_challenge'   => array(
			'label'     => '需求 / 挑战',
			'group'     => 'story',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'words', 'min' => 0, 'max' => 0 ),
		),
		'opd_case_work'        => array(
			'label'     => '我们做了什么',
			'group'     => 'story',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'words', 'min' => 0, 'max' => 0 ),
		),
		'opd_case_result'      => array(
			'label'     => '结果',
			'group'     => 'story',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'words', 'min' => 0, 'max' => 0 ),
		),
		'opd_case_metrics'     => array(
			'label'       => '关键指标（可增删行：标签 + 数值）',
			'group'       => 'story',
			'type'        => 'array',
			'control'     => 'repeatable',
			'item_type'   => 'object',
			'item_fields' => array(
				'label' => array( 'label' => '标签', 'control' => 'text' ),
				'value' => array( 'label' => '数值', 'control' => 'text' ),
			),
		),
		'opd_case_quote'       => array(
			'label'     => '客户证言（可选；目前为工程团队项目笔记）',
			'group'     => 'story',
			'type'      => 'string',
			'control'   => 'textarea',
			'multiline' => true,
			'counter'   => array( 'mode' => 'words', 'min' => 0, 'max' => 0 ),
		),
		'opd_case_quote_by'    => array(
			'label'   => '证言署名（可选）',
			'group'   => 'story',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_case_gallery'     => array(
			'label'     => '图库（附件 ID）',
			'group'     => 'media',
			'type'      => 'array',
			'control'   => 'gallery',
			'item_type' => 'integer',
		),
	);
}

/** Extra fields for the built-in post (news article). */
function opd_headless_get_post_fields() {
	return array(
		'opd_meta_title'           => array(
			'label'   => 'SEO 标题（<title>，留空则用正文标题）',
			'group'   => 'seo',
			'type'    => 'string',
			'control' => 'text',
			'hint'    => '建议 ≤ 60 字符（不含 | One Plus Display）',
		),
		'opd_news_author'           => array(
			'label'   => '作者显示名',
			'group'   => 'news',
			'type'    => 'string',
			'control' => 'text',
		),
		'opd_news_read_minutes'     => array(
			'label'   => '阅读时长（分钟，留空则前端自动估算）',
			'group'   => 'news',
			'type'    => 'string',
			'control' => 'number',
		),
		'opd_news_related_products' => array(
			'label'     => '相关产品（可多选）',
			'group'     => 'news',
			'type'      => 'array',
			'control'   => 'product_multi',
			'item_type' => 'integer',
		),
	);
}

/**
 * Video fields. Only the first two are editable; `opd_video_id` is derived
 * from the URL on save and exists so the front end can read it straight from
 * REST without parsing the link again.
 */
function opd_headless_get_video_fields() {
	return array(
		'opd_video_url'  => array(
			'label'   => 'YouTube 链接 *',
			'group'   => 'video',
			'type'    => 'string',
			'control' => 'text',
			'hint'    => '必填。支持 watch?v= / youtu.be/ / 纯视频 ID',
		),
		'opd_video_date' => array(
			'label'   => '发布日期',
			'group'   => 'video',
			'type'    => 'string',
			'control' => 'text',
			'hint'    => 'YYYY-MM-DD，留空则用文章发布时间',
		),
		'opd_video_id'   => array(
			'label'   => 'YouTube ID（自动）',
			'group'   => 'video',
			'type'    => 'string',
			'control' => 'text',
			'hidden'  => true,
		),
	);
}

/** All custom fields, keyed by meta key, across every supported post type. */
function opd_headless_get_all_fields() {
	return array_merge(
		opd_headless_get_fields(),
		opd_headless_get_case_fields(),
		opd_headless_get_post_fields(),
		opd_headless_get_video_fields()
	);
}

/**
 * Reduce the three accepted link forms to the plain 11-character video ID.
 * Returns an empty string when nothing recognisable is found.
 */
function opd_headless_youtube_id( $value ) {
	$value = trim( (string) $value );
	if ( '' === $value ) {
		return '';
	}
	if ( preg_match( '/^[A-Za-z0-9_-]{11}$/', $value ) ) {
		return $value;
	}
	if ( preg_match( '#youtu\.be/([A-Za-z0-9_-]{11})#i', $value, $matches ) ) {
		return $matches[1];
	}
	if ( preg_match( '#[?&]v=([A-Za-z0-9_-]{11})#i', $value, $matches ) ) {
		return $matches[1];
	}
	if ( preg_match( '#youtube\.com/(?:embed|v|shorts)/([A-Za-z0-9_-]{11})#i', $value, $matches ) ) {
		return $matches[1];
	}
	return '';
}

/**
 * Keep the derived ID in step with the URL whether the editor saved the
 * metabox or a client wrote the meta over REST.
 */
add_action( 'added_post_meta', 'opd_headless_sync_video_id', 10, 4 );
add_action( 'updated_post_meta', 'opd_headless_sync_video_id', 10, 4 );

function opd_headless_sync_video_id( $meta_id, $post_id, $meta_key, $meta_value ) {
	if ( 'opd_video_url' !== $meta_key || 'video' !== get_post_type( $post_id ) ) {
		return;
	}
	update_post_meta( $post_id, 'opd_video_id', opd_headless_youtube_id( $meta_value ) );
}

/** Sanitize one field value against its definition. */
function opd_headless_sanitize_field( $key, $value ) {
	$fields = opd_headless_get_all_fields();
	if ( ! isset( $fields[ $key ] ) ) {
		return $value;
	}
	$def = $fields[ $key ];

	if ( 'string' === $def['type'] ) {
		return ! empty( $def['multiline'] )
			? sanitize_textarea_field( $value )
			: sanitize_text_field( $value );
	}

	if ( 'array' !== $def['type'] || ! is_array( $value ) ) {
		return array();
	}

	$item_type = isset( $def['item_type'] ) ? $def['item_type'] : 'string';

	if ( 'integer' === $item_type ) {
		return array_values( array_filter( array_map( 'intval', $value ) ) );
	}

	$out = array();
	foreach ( $value as $row ) {
		if ( 'object' === $item_type ) {
			$clean = array();
			foreach ( $def['item_fields'] as $subkey => $subdef ) {
				$raw                 = is_array( $row ) && isset( $row[ $subkey ] ) ? $row[ $subkey ] : '';
				$clean[ $subkey ]    = 'textarea' === $subdef['control']
					? sanitize_textarea_field( $raw )
					: sanitize_text_field( $raw );
			}
			$out[] = $clean;
		} else {
			$out[] = sanitize_text_field( $row );
		}
	}

	return array_values( $out );
}

add_action( 'init', 'opd_headless_register_meta' );

function opd_headless_register_meta() {
	$sets = array(
		'product'    => opd_headless_get_fields(),
		'case_study' => opd_headless_get_case_fields(),
		'post'       => opd_headless_get_post_fields(),
		'video'      => opd_headless_get_video_fields(),
	);

	foreach ( $sets as $post_type => $fields ) {
	foreach ( $fields as $key => $def ) {
		$schema = array( 'type' => $def['type'] );

		if ( 'array' === $def['type'] ) {
			$item_type = isset( $def['item_type'] ) ? $def['item_type'] : 'string';

			if ( 'object' === $item_type ) {
				$properties = array();
				foreach ( $def['item_fields'] as $subkey => $subdef ) {
					$properties[ $subkey ] = array( 'type' => 'string' );
				}
				$schema['items'] = array(
					'type'       => 'object',
					'properties' => $properties,
				);
			} else {
				$schema['items'] = array(
					'type' => 'integer' === $item_type ? 'integer' : 'string',
				);
			}
		}

		register_post_meta(
			$post_type,
			$key,
			array(
				'type'              => $def['type'],
				'single'            => true,
				'show_in_rest'      => array( 'schema' => $schema ),
				'sanitize_callback' => function ( $value ) use ( $key ) {
					return opd_headless_sanitize_field( $key, $value );
				},
				'auth_callback'     => function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}
	}
}
