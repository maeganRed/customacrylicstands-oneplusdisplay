<?php
/**
 * Product copy pipeline: prompt generation, strict JSON parsing and apply.
 *
 * The prompt template (templates/product-prompt.md) owns the writing rules.
 * This file only fills its placeholders and implements the JSON contract and
 * the hard-coded validation rules. All helpers are plain functions so they
 * can also be exercised with `wp eval-file` during local testing.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/* -------------------------------------------------------------------------
 * Prompt generation
 * ---------------------------------------------------------------------- */

/**
 * The fixed 8-line fact card: meta key => canonical Chinese label.
 * This is the single source of truth for parsing, rendering and saving.
 */
function opd_pc_fact_fields() {
	return array(
		'opd_cn_name'        => '中文名',
		'opd_keywords'       => '英文关键词',
		'opd_buyer'          => '卖给谁',
		'opd_look'           => '长什么样',
		'opd_put_inside'     => '放什么',
		'opd_special'        => '特别的地方',
		'opd_differentiator' => '和同类最不一样的一点',
		'opd_objection'      => '客户最常问的一句原话',
	);
}

/** Labels that must be present and non-empty when parsing a fact card. */
function opd_pc_required_fact_labels() {
	return array( '中文名', '英文关键词', '卖给谁', '长什么样', '放什么' );
}

/** Build the canonical 8-line block from a key => value array. */
function opd_pc_build_facts_block( $values ) {
	$lines = array();
	foreach ( opd_pc_fact_fields() as $key => $label ) {
		$value         = is_array( $values ) && isset( $values[ $key ] ) ? trim( (string) $values[ $key ] ) : '';
		$lines[]       = $label . ': ' . $value;
	}
	return implode( "\n", $lines );
}

/** Saved block wins; old products fall back to their 8 stored fields. */
function opd_pc_facts_block_for( $post_id ) {
	$block = trim( (string) get_post_meta( $post_id, 'opd_facts_block', true ) );
	if ( '' !== $block ) {
		return $block;
	}

	$values = array();
	foreach ( opd_pc_fact_fields() as $key => $label ) {
		$values[ $key ] = get_post_meta( $post_id, $key, true );
	}
	return opd_pc_build_facts_block( $values );
}

function opd_pc_char_len( $text ) {
	$text = (string) $text;
	return function_exists( 'mb_strlen' ) ? mb_strlen( $text, 'UTF-8' ) : strlen( $text );
}

function opd_pc_word_array( $text ) {
	$text = trim( (string) $text );
	return '' === $text ? array() : preg_split( '/\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY );
}

/** -[facts]: the fact-card block verbatim (saved block, or legacy fallback). */
function opd_pc_render_facts( $post_id ) {
	return opd_pc_facts_block_for( $post_id );
}

/** -[images]: exact filenames plus their current alt text. */
function opd_pc_render_images( $post_id ) {
	$ids = get_post_meta( $post_id, 'opd_gallery', true );
	$ids = is_array( $ids ) ? array_values( array_filter( array_map( 'intval', $ids ) ) ) : array();

	$featured = (int) get_post_meta( $post_id, '_thumbnail_id', true );
	if ( $featured ) {
		array_unshift( $ids, $featured );
	}
	$ids = array_values( array_unique( $ids ) );

	if ( ! $ids ) {
		return '(尚无图片：请先上传特色图或图库图片)';
	}

	$lines = array();
	foreach ( $ids as $id ) {
		$file     = get_attached_file( $id );
		$filename = $file ? wp_basename( $file ) : '(附件 ' . $id . ' 无文件路径)';
		$alt      = trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) );
		$prefix   = ( $id === $featured ) ? '(特色图) ' : '';
		$lines[]  = '- ' . $prefix . $filename . ' | alt: ' . ( '' !== $alt ? $alt : '(空)' );
	}
	return implode( "\n", $lines );
}

/** One `name — slug` list for a taxonomy. */
function opd_pc_term_list( $taxonomy ) {
	$terms = get_terms(
		array(
			'taxonomy'   => $taxonomy,
			'hide_empty' => false,
			'orderby'    => 'name',
			'order'      => 'ASC',
		)
	);
	if ( is_wp_error( $terms ) ) {
		$terms = array();
	}

	$lines = array();
	foreach ( $terms as $term ) {
		$name    = html_entity_decode( $term->name, ENT_QUOTES, 'UTF-8' );
		$lines[] = '- ' . $name . ' — ' . $term->slug;
	}
	return $lines ? implode( "\n", $lines ) : '(' . $taxonomy . ' 分类为空)';
}

/** -[categories]: both taxonomies, each with its own slug list. */
function opd_pc_render_categories() {
	return implode(
		"\n\n",
		array(
			'行业分类 industry（category 字段从这里选一个 slug）：',
			opd_pc_term_list( 'industry' ),
			'展示类型 product_category（product_category 字段从这里选一个 slug）：',
			opd_pc_term_list( 'product_category' ),
		)
	);
}

/** The JSON contract and one complete example, injected as -[schema]. */
function opd_pc_schema_text() {
	return <<<'OPD_SCHEMA'
JSON 字段契约（字段名固定，不可增删改名）：

{
  "post_title": "English product name, 8–14 words",
  "slug": "lowercase-hyphen-slug",
  "h1": "",
  "meta_title": "",
  "meta_description": "",
  "description": "",
  "highlights": ["", "", "", ""],
  "features": [{"title": "", "description": ""}, {"title": "", "description": ""}, {"title": "", "description": ""}, {"title": "", "description": ""}],
  "specs": [{"label": "", "value": ""}],
  "spec_note": "",
  "faqs": [{"question": "", "answer": ""}],
  "category": "industry-slug",
  "product_category": "product-category-slug",
  "image_alts": [{"filename": "exact-file-name.webp", "alt": ""}],
  "internal_links": [{"anchor": "", "url": "/path/"}]
}

完整示例对象（只演示格式，内容必须按本案事实卡重写）：

{
  "post_title": "Custom Five Tier Clear Acrylic Lighter Display Cabinet For Smoke Shop Counters",
  "slug": "custom-acrylic-lighter-display-cabinet",
  "h1": "Custom Acrylic Lighter Display Cabinet For Smoke Shops And Convenience Stores",
  "meta_title": "Custom Acrylic Lighter Cabinet | Factory Direct",
  "meta_description": "Custom acrylic lighter display cabinets for smoke shops and convenience stores. We build your size, your print and your lock. MOQ 100 sets per design.",
  "description": "This is a lockable acrylic lighter display cabinet for smoke shops, vape stores and convenience stores. Five clear trays hold lighters in rows behind a keyed door. We set the tray pitch to your pack size and print your artwork on the side panels. We confirm the solution in 24 hours and send a sample in 48 hours. Bulk orders take 12 to 15 days after sample approval.",
  "highlights": ["Lockable Clear Door", "Five Tray Levels", "Custom Size And Print", "MOQ 100 Sets"],
  "features": [
    {"title": "Lighter Display Cabinet Trays", "description": "Each clear tray holds one row of lighters. We set the space between trays from your pack size."},
    {"title": "Lockable Clear Door", "description": "The front panel opens like a door. A keyed lock keeps the range visible and secure."},
    {"title": "Print On Side Panels", "description": "We send die-line templates for each printed panel. Your art team places the brand graphics."},
    {"title": "Built To Your Counter", "description": "Height, tray count and print follow your counter space and product range."}
  ],
  "specs": [
    {"label": "Material", "value": "Cast acrylic and PVC foam board"},
    {"label": "Thickness", "value": "5 mm sides, 4 mm shelves"},
    {"label": "Finish", "value": "Diamond-polished edges, black or clear panels"},
    {"label": "Print", "value": "Die-line per printed panel, Pantone match"},
    {"label": "Hardware", "value": "Keyed cam lock, hinge and non-marking feet"},
    {"label": "MOQ", "value": "100 sets per design"},
    {"label": "Sample", "value": "24H solution, 48H sample; fee ~US$100, refunded at 100 sets"},
    {"label": "Bulk lead time", "value": "12–15 days after sample approval"},
    {"label": "Packaging", "value": "Flat-pack for 90%+ container load; pre-assembled options"},
    {"label": "Shipping terms", "value": "FOB, CIF or DDP"}
  ],
  "spec_note": "Tolerance ±1 mm. Print colors match Pantone.",
  "faqs": [
    {"question": "What can this lighter display cabinet hold?", "answer": "It holds lighters, vapes and small gift items. We set the tray pitch to your pack."},
    {"question": "Can we print our own artwork?", "answer": "Yes. We send die-line templates for each printed panel so your team can place brand graphics."},
    {"question": "What is the minimum order?", "answer": "MOQ is 100 sets per design."},
    {"question": "How fast is sampling?", "answer": "We confirm the solution in 24 hours and deliver a sample in 48 hours."},
    {"question": "Who does the graphic design?", "answer": "Your art team can place artwork on our die-lines. If you have no design capacity, we can do it."}
  ],
  "category": "vape-cbd-displays",
  "product_category": "countertop-displays",
  "image_alts": [{"filename": "product-front.webp", "alt": "Lockable clear acrylic lighter display cabinet with five tray levels"}],
  "internal_links": [{"anchor": "Custom acrylic displays", "url": "/custom-acrylic-displays/"}]
}
OPD_SCHEMA;
}

/**
 * Generate the complete prompt from the SAVED fact card.
 *
 * @return string|WP_Error
 */
function opd_pc_generate_prompt( $post_id ) {
	$post_id = (int) $post_id;
	if ( 'product' !== get_post_type( $post_id ) ) {
		return new WP_Error( 'opd_pc_invalid_post', __( '产品不存在。', 'opd-headless' ), array( 'status' => 404 ) );
	}
	$template = file_get_contents( OPD_HEADLESS_DIR . 'templates/product-prompt.md' );
	if ( false === $template ) {
		return new WP_Error( 'opd_pc_no_template', __( '提示词模板缺失。', 'opd-headless' ), array( 'status' => 500 ) );
	}

	return strtr(
		$template,
		array(
			'{{facts}}'      => opd_pc_render_facts( $post_id ),
			'{{images}}'     => opd_pc_render_images( $post_id ),
			'{{categories}}' => opd_pc_render_categories(),
			'{{site_facts}}' => OPD_PC_SITE_FACTS,
			'{{schema}}'     => opd_pc_schema_text(),
		)
	);
}

/* -------------------------------------------------------------------------
 * Fact card: static prompt, tolerant parsing and save
 * ---------------------------------------------------------------------- */

/**
 * The prompt that tells the web AI how to write a fact card. Static except
 * for the optional brief the boss typed on the product screen.
 *
 * @param string $brief Optional product description from the editor.
 * @return string|WP_Error
 */
function opd_pc_facts_prompt_text( $brief = '' ) {
	$text = file_get_contents( OPD_HEADLESS_DIR . 'templates/product-facts-prompt.md' );
	if ( false === $text ) {
		return new WP_Error( 'opd_pc_no_facts_template', __( '事实卡提示词模板缺失。', 'opd-headless' ), array( 'status' => 500 ) );
	}

	$brief      = trim( (string) $brief );
	$brief_text = '' === $brief
		? '客户没有补充描述，请主要依据产品照片判断，判断不出的留空。'
		: "客户对这个产品的描述如下：\n\n" . $brief;

	return strtr( $text, array( '{{brief}}' => $brief_text ) );
}

/**
 * Parse the 8-line fact card. Tolerates ``` fences (with or without a
 * language), unordered and ordered list prefixes, bold/italic/code markers
 * around the label, full-width colons and blank lines. Unknown lines are
 * collected for the UI instead of failing the request.
 *
 * Result keys (use these exact names):
 * - `ok`            bool, true when no required label is missing
 * - `fields`        array keyed by the 8 opd_* meta keys
 * - `ignored_lines` array of original text lines that were not recognised
 * - `errors`        array of missing-required-label messages
 *
 * @return array{ok:bool,fields:array,ignored_lines:array,errors:array}
 */
function opd_pc_parse_facts_block( $block ) {
	$text = is_string( $block ) ? $block : '';
	$text = preg_replace( '/^\s*```[^\r\n]*\r?\n?/', '', $text );
	$text = preg_replace( '/\s*```\s*$/', '', $text );

	$values  = array_fill_keys( array_keys( opd_pc_fact_fields() ), '' );
	$ignored = array();

	// Unordered markers and ordered markers (`1. ` / `1) ` / `(1) `) can be
	// stacked by the AI, so strip them repeatedly from the line start.
	$prefix_re = '/^\s*(?:[-*+]\s+|\*{1,2}\s*|\(?\d+[.)]\s*)+/u';

	$lines = preg_split( '/\r\n|\r|\n/u', $text );
	foreach ( $lines as $line ) {
		$line = trim( $line );
		if ( '' === $line ) {
			continue;
		}
		$clean = trim( preg_replace( $prefix_re, '', $line ) );
		$clean = str_replace( '：', ':', $clean );

		if ( false === strpos( $clean, ':' ) ) {
			$ignored[] = $line;
			continue;
		}
		list( $label, $value ) = explode( ':', $clean, 2 );
		// Labels may come back as `**中文名**`, `_中文名_`, `` `中文名` `` or
		// `> 中文名`; strip those markers before comparing.
		$label = trim( str_replace( array( '*', '_', '`', '>' ), '', $label ) );
		// Bold/code markers in the value are formatting, not content.
		$value = trim( str_replace( array( '*', '`' ), '', $value ) );

		$found = false;
		foreach ( opd_pc_fact_fields() as $key => $canonical ) {
			if ( $canonical === $label ) {
				$values[ $key ] = $value;
				$found          = true;
				break;
			}
		}
		if ( ! $found ) {
			$ignored[] = $line;
		}
	}

	$errors = array();
	foreach ( opd_pc_required_fact_labels() as $required ) {
		foreach ( opd_pc_fact_fields() as $key => $canonical ) {
			if ( $canonical === $required && '' === $values[ $key ] ) {
				$errors[] = '缺少必填标签或值为空：' . $required;
				break;
			}
		}
	}

	return array(
		'ok'            => empty( $errors ),
		'fields'        => $values,
		'ignored_lines' => $ignored,
		'errors'        => $errors,
	);
}

/**
 * Parse, validate, save both representations of the fact card, then generate
 * the full detail-page prompt from the just-saved block.
 *
 * @return array Result with `status` (200 / 400 / 409).
 */
function opd_pc_save_facts( $post_id, $block ) {
	$post_id = (int) $post_id;
	$parsed  = opd_pc_parse_facts_block( $block );
	$result  = array(
		'ok'            => false,
		'fields'        => $parsed['fields'],
		'ignored_lines' => $parsed['ignored_lines'],
		'errors'        => $parsed['errors'],
		'status'        => 400,
	);

	if ( ! empty( $parsed['errors'] ) ) {
		return $result; // nothing written
	}

	update_post_meta( $post_id, 'opd_facts_block', trim( (string) $block ) );
	foreach ( $parsed['fields'] as $key => $value ) {
		update_post_meta( $post_id, $key, $value );
	}

	$prompt = opd_pc_generate_prompt( $post_id );
	if ( is_wp_error( $prompt ) ) {
		$result['errors'] = array( $prompt->get_error_message() );
		return $result;
	}

	$result['ok']     = true;
	$result['facts']  = $parsed['fields'];
	$result['prompt'] = $prompt;
	$result['status'] = 200;
	return $result;
}

/* -------------------------------------------------------------------------
 * Parsing and validation
 * ---------------------------------------------------------------------- */

/** Empty structure matching the JSON contract. */
function opd_pc_empty_fields() {
	return array(
		'post_title'       => '',
		'slug'             => '',
		'h1'               => '',
		'meta_title'       => '',
		'meta_description' => '',
		'description'      => '',
		'highlights'       => array(),
		'features'         => array(),
		'specs'            => array(),
		'spec_note'        => '',
		'faqs'             => array(),
		'category'         => '',
		'product_category' => '',
		'image_alts'       => array(),
		'internal_links'   => array(),
	);
}

function opd_pc_clean_string( $value ) {
	return is_scalar( $value ) ? trim( (string) $value ) : '';
}

/** Normalize one list of objects to fixed subkeys, dropping extra keys. */
function opd_pc_clean_objects( $value, $subkeys ) {
	$out = array();
	if ( ! is_array( $value ) ) {
		return $out;
	}
	foreach ( $value as $row ) {
		$clean = array();
		foreach ( $subkeys as $subkey ) {
			$clean[ $subkey ] = is_array( $row ) ? opd_pc_clean_string( isset( $row[ $subkey ] ) ? $row[ $subkey ] : '' ) : '';
		}
		$out[] = $clean;
	}
	return array_values( $out );
}

/** Normalize decoded JSON into the exact contract shape. */
function opd_pc_normalize_fields( $decoded ) {
	$fields            = opd_pc_empty_fields();
	$string_keys       = array( 'post_title', 'slug', 'h1', 'meta_title', 'meta_description', 'description', 'spec_note', 'category', 'product_category' );
	$highlight_list    = isset( $decoded['highlights'] ) && is_array( $decoded['highlights'] ) ? $decoded['highlights'] : array();

	foreach ( $string_keys as $key ) {
		$fields[ $key ] = opd_pc_clean_string( isset( $decoded[ $key ] ) ? $decoded[ $key ] : '' );
	}

	$fields['highlights']     = array_values( array_map( 'opd_pc_clean_string', $highlight_list ) );
	$fields['features']       = opd_pc_clean_objects( isset( $decoded['features'] ) ? $decoded['features'] : array(), array( 'title', 'description' ) );
	$fields['specs']          = opd_pc_clean_objects( isset( $decoded['specs'] ) ? $decoded['specs'] : array(), array( 'label', 'value' ) );
	$fields['faqs']           = opd_pc_clean_objects( isset( $decoded['faqs'] ) ? $decoded['faqs'] : array(), array( 'question', 'answer' ) );
	$fields['image_alts']     = opd_pc_clean_objects( isset( $decoded['image_alts'] ) ? $decoded['image_alts'] : array(), array( 'filename', 'alt' ) );
	$fields['internal_links'] = opd_pc_clean_objects( isset( $decoded['internal_links'] ) ? $decoded['internal_links'] : array(), array( 'anchor', 'url' ) );

	return $fields;
}

/** All scalar values from the normalized fields, as one searchable string. */
function opd_pc_collect_text( $fields ) {
	$parts = array();
	$walk  = function ( $value ) use ( &$walk, &$parts ) {
		if ( is_array( $value ) ) {
			foreach ( $value as $item ) {
				$walk( $item );
			}
		} elseif ( is_scalar( $value ) ) {
			$parts[] = (string) $value;
		}
	};
	$walk( $fields );
	return implode( "\n", $parts );
}

/**
 * Extract number tokens. Bare numbers used as list markers (`1.` / `2)`) are
 * ignored, as are numbers glued to letters (`q1`, `v2`, `H1`, `ISO9001`):
 * those are labels or model names, not numeric claims. A unit written with a
 * letter (`48H`, `5 mm`) is still a number, because the letter belongs to the
 * unit rather than to the surrounding word.
 *
 * @return array<string,string> normalized token => original token
 */
function opd_pc_extract_numbers( $text ) {
	$text    = (string) $text;
	$pattern = '/\d[\d,.]*\s?(?:mm|cm|m²|kg|sets?|days?|hours?|h|%|years?|people|staff|US\$)?/iu';
	$unit_re = '/(mm|cm|m²|m2|kg|sets?|days?|hours?|hour|h|%|years?|year|people|staff|US\$)$/iu';

	preg_match_all( $pattern, $text, $matches, PREG_OFFSET_CAPTURE );

	$out = array();
	foreach ( $matches[0] as $match ) {
		$token  = $match[0];
		$offset = $match[1];
		$unit   = preg_match( $unit_re, $token, $unit_match ) ? $unit_match[1] : '';

		// Work from the digits, not the optional whitespace/unit suffix: a
		// space after "5 tier" means the "t" is not glued to the number.
		preg_match( '/^[\d,.]+/', $token, $digit_match );
		$digits_end = $offset + strlen( $digit_match[0] );
		$before     = $offset > 0 ? substr( $text, $offset - 1, 1 ) : '';
		$after      = substr( $text, $digits_end, 1 );

		// A letter that starts a matched unit (48H) is allowed; any other
		// letter touching the number marks it as a label (q1, 1st, ISO9001).
		$immediate_unit = '';
		if ( '' !== $unit && preg_match( '/^' . preg_quote( $unit, '/' ) . '/iu', substr( $text, $digits_end ) ) ) {
			$immediate_unit = $unit;
		}
		if ( preg_match( '/[A-Za-z]/', $before ) ) {
			continue;
		}
		if ( preg_match( '/[A-Za-z]/', $after ) && '' === $immediate_unit ) {
			continue;
		}

		if ( '' === $unit && preg_match( '/^\s*[.)\]]/', substr( $text, $offset + strlen( $token ), 3 ) ) ) {
			continue; // pure list marker
		}

		$normalized = opd_pc_normalize_number_token( $token );
		if ( '' !== $normalized && ! isset( $out[ $normalized ] ) ) {
			$out[ $normalized ] = trim( $token );
		}
	}
	return $out;
}

/** Lowercase + alias units so `24H`, `24 hours` and `24h` compare equal. */
function opd_pc_normalize_number_token( $token ) {
	$token = trim( (string) $token );
	$unit  = '';
	$number = $token;

	if ( preg_match( '/(mm|cm|m²|m2|kg|sets?|days?|hours?|hour|h|%|years?|year|people|staff|US\$)$/iu', $token, $m ) ) {
		$unit   = $m[1];
		$number = substr( $token, 0, strlen( $token ) - strlen( $m[0] ) );
	}

	$number = preg_replace( '/[\s,]/', '', $number );
	$unit   = strtolower( $unit );
	$aliases = array(
		'h'     => 'hours',
		'hour'  => 'hours',
		'hours' => 'hours',
		'm2'    => 'm²',
		'm²'    => 'm²',
		'day'   => 'days',
		'days'  => 'days',
		'set'   => 'sets',
		'sets'  => 'sets',
		'year'  => 'years',
		'years' => 'years',
	);
	if ( isset( $aliases[ $unit ] ) ) {
		$unit = $aliases[ $unit ];
	}
	return $number . $unit;
}

/** Numbers allowed by the fact card plus the fixed site facts. */
function opd_pc_source_numbers( $post_id ) {
	$text = "\n" . opd_pc_facts_block_for( $post_id );
	$text .= "\n" . OPD_PC_SITE_FACTS;
	return opd_pc_extract_numbers( $text );
}

/**
 * Parse + validate without writing anything.
 *
 * @return array{ok:bool,fields:array,warnings:array,errors:array}
 */
function opd_pc_parse( $post_id, $raw ) {
	$post_id  = (int) $post_id;
	$fields   = opd_pc_empty_fields();
	$errors   = array();
	$warnings = array();
	$text     = is_string( $raw ) ? $raw : '';

	// Strip ```json fences, then take the first { through the last }.
	$text = preg_replace( '/^\s*```(?:json)?\s*/i', '', $text );
	$text = preg_replace( '/\s*```\s*$/', '', $text );
	$first = strpos( $text, '{' );
	$last  = strrpos( $text, '}' );

	if ( false === $first || false === $last || $last < $first ) {
		return array(
			'ok'       => false,
			'fields'   => $fields,
			'warnings' => $warnings,
			'errors'   => array( '未找到 JSON 对象：请粘贴一个完整的 {...} JSON。' ),
		);
	}

	$json = substr( $text, $first, $last - $first + 1 );

	// Decode twice: the object form proves it is {...} rather than [...],
	// including the empty-object case (which then yields missing-field errors).
	$object  = json_decode( $json );
	$decoded = json_decode( $json, true );
	if ( JSON_ERROR_NONE !== json_last_error() || ! $object instanceof stdClass || ! is_array( $decoded ) ) {
		return array(
			'ok'       => false,
			'fields'   => $fields,
			'warnings' => $warnings,
			'errors'   => array( 'JSON 解析失败：' . json_last_error_msg() . '。请确认返回的是单个 JSON 对象。' ),
		);
	}

	$fields = opd_pc_normalize_fields( $decoded );

	// Required fields. There are two taxonomies: industry and product_category.
	$required = array( 'post_title', 'slug', 'h1', 'meta_title', 'meta_description', 'description', 'category', 'product_category' );
	$required_labels = array(
		'category'         => 'category（行业分类 industry）',
		'product_category' => 'product_category（展示类型 product_category）',
	);
	foreach ( $required as $key ) {
		if ( '' === $fields[ $key ] ) {
			$errors[] = '缺少必填字段：' . ( isset( $required_labels[ $key ] ) ? $required_labels[ $key ] : $key );
		}
	}

	// Lengths.
	$h1_len = opd_pc_char_len( $fields['h1'] );
	if ( '' !== $fields['h1'] && ( $h1_len < 60 || $h1_len > 90 ) ) {
		$errors[] = 'h1 长度 ' . $h1_len . ' 字符，应为 60–90 字符';
	}
	$meta_title_len = opd_pc_char_len( $fields['meta_title'] );
	if ( $meta_title_len > 60 ) {
		$errors[] = 'meta_title 长度 ' . $meta_title_len . ' 字符，不应超过 60 字符';
	}
	$meta_desc_len = opd_pc_char_len( $fields['meta_description'] );
	if ( '' !== $fields['meta_description'] && ( $meta_desc_len < 120 || $meta_desc_len > 165 ) ) {
		$errors[] = 'meta_description 长度 ' . $meta_desc_len . ' 字符，应为 120–165 字符';
	}
	$desc_words = count( opd_pc_word_array( $fields['description'] ) );
	if ( '' !== $fields['description'] && ( $desc_words < 40 || $desc_words > 120 ) ) {
		$errors[] = 'description 长度 ' . $desc_words . ' 词，应为 40–120 词';
	}

	// Counts.
	$highlights = count( $fields['highlights'] );
	if ( 4 !== $highlights ) {
		$errors[] = 'highlights 数量 ' . $highlights . '，必须正好 4 条';
	}
	foreach ( $fields['highlights'] as $index => $highlight ) {
		$words = count( opd_pc_word_array( $highlight ) );
		if ( $words < 1 || $words > 6 ) {
			$errors[] = 'highlights[' . $index . '] 长度 ' . $words . ' 词，应为 1–6 词';
		}
	}
	$features = count( $fields['features'] );
	if ( 4 !== $features ) {
		$errors[] = 'features 数量 ' . $features . '，必须正好 4 条';
	}
	$specs = count( $fields['specs'] );
	if ( 10 !== $specs ) {
		$errors[] = 'specs 应为 10 条';
	}
	$faqs = count( $fields['faqs'] );
	if ( $faqs < 5 || $faqs > 6 ) {
		$errors[] = 'faqs 数量 ' . $faqs . '，应为 5–6 条';
	}

	// Both taxonomy whitelists.
	$taxonomies = array(
		'category'         => 'industry',
		'product_category' => 'product_category',
	);
	foreach ( $taxonomies as $field_key => $taxonomy ) {
		if ( '' === $fields[ $field_key ] ) {
			continue;
		}
		$term = get_term_by( 'slug', $fields[ $field_key ], $taxonomy );
		if ( ! $term || is_wp_error( $term ) ) {
			$errors[] = '分类 slug 不存在于 ' . $taxonomy . ' 分类法（' . $field_key . '）：' . $fields[ $field_key ];
		}
	}

	// Slug format.
	if ( '' !== $fields['slug'] && ( ! preg_match( '/^[a-z0-9-]+$/', $fields['slug'] ) || opd_pc_char_len( $fields['slug'] ) > 60 ) ) {
		$errors[] = 'slug 只允许 [a-z0-9-] 且不超过 60 字符：' . $fields['slug'];
	}

	// Banned words / characters, checked across every output string.
	$all_text = opd_pc_collect_text( $fields );
	$banned   = array(
		'/\b2\s*[- ]\s*days?\b/i' => '禁用词：2-day / 2 days（统一写 48 hours）',
		'/\bin stock\b/i'         => '禁用词：in stock',
		'/\bready stock\b/i'      => '禁用词：ready stock',
		'/[\x{0400}-\x{04FF}]/u'  => '禁用字符：疑似 ОЕМ 类的非拉丁字母',
		'/\*\*/'                  => '禁用标记：** 高亮标记不能出现在产品页文案里',
	);
	foreach ( $banned as $pattern => $message ) {
		if ( preg_match( $pattern, $all_text ) ) {
			$errors[] = $message;
		}
	}

	// Fact lock: every number in the output must be traceable to the fact card
	// or the fixed site facts.
	$source_numbers = opd_pc_source_numbers( $post_id );
	foreach ( opd_pc_extract_numbers( $all_text ) as $normalized => $original ) {
		if ( ! isset( $source_numbers[ $normalized ] ) ) {
			$warnings[] = '数字 ' . $original . ' 无出处';
		}
	}

	// Keyword must appear in the first 25 words of description.
	$keywords = array_filter( array_map( 'trim', explode( ',', (string) get_post_meta( $post_id, 'opd_keywords', true ) ) ) );
	if ( $keywords && '' !== $fields['description'] ) {
		$first_25 = implode( ' ', array_slice( opd_pc_word_array( $fields['description'] ), 0, 25 ) );
		$has_keyword = false;
		foreach ( $keywords as $keyword ) {
			if ( '' !== $keyword && false !== stripos( $first_25, $keyword ) ) {
				$has_keyword = true;
				break;
			}
		}
		if ( ! $has_keyword ) {
			$warnings[] = 'description 首 25 词未出现产品关键词（' . implode( ' / ', $keywords ) . '）';
		}
	}

	return array(
		'ok'       => empty( $errors ),
		'fields'   => $fields,
		'warnings' => array_values( $warnings ),
		'errors'   => array_values( $errors ),
	);
}

/* -------------------------------------------------------------------------
 * Apply
 * ---------------------------------------------------------------------- */

/**
 * Parse, gate on warnings, then write to the product. Never changes status,
 * media library items or unrelated meta.
 *
 * @return array Result including `status` (200 / 400 / 409 / 500).
 */
function opd_pc_apply( $post_id, $raw, $confirm_warnings = false ) {
	$post_id = (int) $post_id;
	$result  = opd_pc_parse( $post_id, $raw );
	$result['status'] = 200;

	if ( ! empty( $result['errors'] ) ) {
		$result['ok']     = false;
		$result['status'] = 400;
		$result['error']  = '校验未通过，未写入任何字段。';
		return $result;
	}

	if ( ! empty( $result['warnings'] ) && true !== $confirm_warnings ) {
		$result['ok']     = false;
		$result['status'] = 409;
		$result['error']  = '还有 ' . count( $result['warnings'] ) . ' 条警告，确认继续';
		return $result;
	}

	$fields = $result['fields'];

	$postarr = array(
		'ID'         => $post_id,
		'post_title' => $fields['post_title'],
	);
	if ( '' !== $fields['slug'] ) {
		$postarr['post_name'] = $fields['slug'];
	}
	$updated = wp_update_post( $postarr, true );
	if ( is_wp_error( $updated ) ) {
		$result['ok']     = false;
		$result['status'] = 500;
		$result['error']  = $updated->get_error_message();
		return $result;
	}

	$text_meta = array(
		'h1'               => 'opd_h1',
		'meta_title'       => 'opd_meta_title',
		'meta_description' => 'opd_meta_description',
		'description'      => 'opd_description',
		'spec_note'        => 'opd_spec_note',
	);
	foreach ( $text_meta as $key => $meta_key ) {
		update_post_meta( $post_id, $meta_key, $fields[ $key ] );
	}

	$array_meta = array(
		'highlights' => 'opd_highlights',
		'features'   => 'opd_features',
		'specs'      => 'opd_specs',
		'faqs'       => 'opd_faqs',
	);
	foreach ( $array_meta as $key => $meta_key ) {
		update_post_meta( $post_id, $meta_key, $fields[ $key ] );
	}

	// Replace (not append) the single term in each taxonomy.
	foreach ( array( 'category' => 'industry', 'product_category' => 'product_category' ) as $field_key => $taxonomy ) {
		$term = get_term_by( 'slug', $fields[ $field_key ], $taxonomy );
		if ( $term && ! is_wp_error( $term ) ) {
			wp_set_object_terms( $post_id, array( (int) $term->term_id ), $taxonomy, false );
		}
	}

	// Match gallery attachments by exact filename and update their alt meta.
	$gallery = get_post_meta( $post_id, 'opd_gallery', true );
	$gallery = is_array( $gallery ) ? array_values( array_filter( array_map( 'intval', $gallery ) ) ) : array();
	$by_name = array();
	foreach ( $gallery as $attachment_id ) {
		$file = get_attached_file( $attachment_id );
		if ( $file ) {
			$by_name[ wp_basename( $file ) ] = (int) $attachment_id;
		}
	}
	foreach ( $fields['image_alts'] as $entry ) {
		if ( isset( $by_name[ $entry['filename'] ] ) ) {
			update_post_meta( $by_name[ $entry['filename'] ], '_wp_attachment_image_alt', $entry['alt'] );
		}
	}

	// A new-product screen starts as auto-draft. Turn it into a real draft so
	// the post shows in "All Products" and the Publish button works.
	if ( 'auto-draft' === get_post_status( $post_id ) ) {
		$promoted = wp_update_post(
			array(
				'ID'          => $post_id,
				'post_status' => 'draft',
			),
			true
		);
		if ( is_wp_error( $promoted ) ) {
			$result['ok']     = false;
			$result['status'] = 500;
			$result['error']  = $promoted->get_error_message();
			return $result;
		}
	}

	$result['ok']      = true;
	$result['post_id'] = (int) $post_id; // tell the UI which post actually received the fields
	$result['applied'] = array(
		'post_title'       => $fields['post_title'],
		'slug'             => $fields['slug'],
		'h1'               => $fields['h1'],
		'meta_title'       => $fields['meta_title'],
		'meta_description' => $fields['meta_description'],
		'description'      => $fields['description'],
		'highlights'       => $fields['highlights'],
		'features'         => $fields['features'],
		'specs'            => $fields['specs'],
		'spec_note'        => $fields['spec_note'],
		'faqs'             => $fields['faqs'],
		'category'         => $fields['category'],
		'product_category' => $fields['product_category'],
		'image_alts'       => $fields['image_alts'],
	);
	return $result;
}

/* -------------------------------------------------------------------------
 * UI preview metadata
 * ---------------------------------------------------------------------- */

/** Checkable / displayable fields for the parse preview table. */
function opd_pc_preview_fields() {
	return array(
		array( 'key' => 'post_title', 'label' => '文章标题', 'mode' => 'words', 'min' => 8, 'max' => 14 ),
		array( 'key' => 'slug', 'label' => 'URL 别名', 'mode' => 'chars', 'min' => 1, 'max' => 60 ),
		array( 'key' => 'h1', 'label' => 'H1 标题', 'mode' => 'chars', 'min' => 60, 'max' => 90 ),
		array( 'key' => 'meta_title', 'label' => 'Meta title', 'mode' => 'chars', 'min' => 0, 'max' => 60 ),
		array( 'key' => 'meta_description', 'label' => 'Meta description', 'mode' => 'chars', 'min' => 120, 'max' => 165 ),
		array( 'key' => 'description', 'label' => '页面描述', 'mode' => 'words', 'min' => 40, 'max' => 120 ),
		array( 'key' => 'highlights', 'label' => '亮点', 'mode' => 'items', 'min' => 4, 'max' => 4 ),
		array( 'key' => 'features', 'label' => '特点', 'mode' => 'items', 'min' => 4, 'max' => 4 ),
		array( 'key' => 'specs', 'label' => '规格', 'mode' => 'items', 'min' => 10, 'max' => 10 ),
		array( 'key' => 'spec_note', 'label' => '规格备注', 'mode' => 'chars', 'min' => 0, 'max' => 0 ),
		array( 'key' => 'faqs', 'label' => 'FAQ', 'mode' => 'items', 'min' => 5, 'max' => 6 ),
		array( 'key' => 'category', 'label' => '行业分类 industry', 'mode' => 'text', 'min' => 0, 'max' => 0 ),
		array( 'key' => 'product_category', 'label' => '展示类型 product_category', 'mode' => 'text', 'min' => 0, 'max' => 0 ),
		array( 'key' => 'image_alts', 'label' => '图片 Alt', 'mode' => 'items', 'min' => 0, 'max' => 0 ),
		array( 'key' => 'internal_links', 'label' => '内链建议（不写入）', 'mode' => 'items', 'min' => 0, 'max' => 0 ),
	);
}

/* -------------------------------------------------------------------------
 * REST routes
 * ---------------------------------------------------------------------- */

add_action( 'rest_api_init', 'opd_pc_register_routes' );

function opd_pc_permission( $request ) {
	$post_id = (int) $request->get_param( 'post_id' );
	if ( ! $post_id || 'product' !== get_post_type( $post_id ) || ! current_user_can( 'edit_post', $post_id ) ) {
		return new WP_Error( 'opd_pc_forbidden', __( '无权编辑该产品。', 'opd-headless' ), array( 'status' => 403 ) );
	}
	return true;
}

function opd_pc_register_routes() {
	$post_id_arg = array(
		'post_id' => array(
			'required'          => true,
			'sanitize_callback' => 'absint',
			'validate_callback' => function ( $value ) {
				return (int) $value > 0;
			},
		),
	);
	$raw_arg = array(
		'raw' => array(
			'required' => true,
		),
	);
	$block_arg = array(
		'block' => array(
			'required' => true,
		),
	);

	register_rest_route(
		'opd/v1',
		'/product-copy/facts-prompt',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_pc_route_facts_prompt',
			// Static template: no product ID and no edit_post check needed.
			'permission_callback' => function () {
				return current_user_can( 'edit_posts' );
			},
			'args'                => array(
				'brief' => array(
					'required'          => false,
					'sanitize_callback' => 'sanitize_textarea_field',
				),
			),
		)
	);

	register_rest_route(
		'opd/v1',
		'/product-copy/facts',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_pc_route_facts',
			'permission_callback' => 'opd_pc_permission',
			'args'                => array_merge( $post_id_arg, $block_arg ),
		)
	);

	register_rest_route(
		'opd/v1',
		'/product-copy/prompt',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_pc_route_prompt',
			'permission_callback' => 'opd_pc_permission',
			'args'                => $post_id_arg,
		)
	);

	register_rest_route(
		'opd/v1',
		'/product-copy/parse',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_pc_route_parse',
			'permission_callback' => 'opd_pc_permission',
			'args'                => array_merge( $post_id_arg, $raw_arg ),
		)
	);

	register_rest_route(
		'opd/v1',
		'/product-copy/apply',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_pc_route_apply',
			'permission_callback' => 'opd_pc_permission',
			'args'                => array_merge(
				$post_id_arg,
				$raw_arg,
				array(
					'confirm_warnings' => array(
						'required'          => false,
						'sanitize_callback' => 'rest_sanitize_boolean',
					),
				)
			),
		)
	);
}

function opd_pc_route_facts_prompt( $request ) {
	$brief  = (string) wp_unslash( $request->get_param( 'brief' ) );
	$prompt = opd_pc_facts_prompt_text( $brief );
	if ( is_wp_error( $prompt ) ) {
		return $prompt;
	}
	return rest_ensure_response( array( 'prompt' => $prompt ) );
}

function opd_pc_route_facts( $request ) {
	$result = opd_pc_save_facts(
		(int) $request->get_param( 'post_id' ),
		(string) wp_unslash( $request->get_param( 'block' ) )
	);
	$status = $result['status'];
	unset( $result['status'] );
	return new WP_REST_Response( $result, $status );
}

function opd_pc_route_prompt( $request ) {
	$prompt = opd_pc_generate_prompt( (int) $request->get_param( 'post_id' ) );
	if ( is_wp_error( $prompt ) ) {
		return $prompt;
	}
	return rest_ensure_response( array( 'prompt' => $prompt ) );
}

function opd_pc_route_parse( $request ) {
	// Do not sanitize_text_field() the raw JSON: it would damage quoting.
	$result = opd_pc_parse( (int) $request->get_param( 'post_id' ), (string) wp_unslash( $request->get_param( 'raw' ) ) );
	return rest_ensure_response( $result );
}

function opd_pc_route_apply( $request ) {
	$confirm = $request->get_param( 'confirm_warnings' );
	$confirm = true === $confirm || 'true' === $confirm || 1 === $confirm || '1' === $confirm;
	$result  = opd_pc_apply( (int) $request->get_param( 'post_id' ), (string) wp_unslash( $request->get_param( 'raw' ) ), $confirm );

	$status = $result['status'];
	unset( $result['status'] );
	return new WP_REST_Response( $result, $status );
}
