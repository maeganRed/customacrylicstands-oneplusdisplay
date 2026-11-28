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

/** The 15 top-level keys an AI reply must contain verbatim. */
function opd_pc_contract_keys() {
	return array(
		'post_title', 'slug', 'h1', 'meta_title', 'meta_description',
		'description', 'highlights', 'features', 'specs', 'spec_note',
		'faqs', 'category', 'product_category', 'image_alts', 'internal_links',
	);
}

/** Empty structure matching the JSON contract, plus the derived slug_final. */
function opd_pc_empty_fields() {
	return array(
		'post_title'       => '',
		'slug_final'       => '',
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

/** Lowercase, strip punctuation, split into words. */
function opd_pc_words_normalized( $text ) {
	$text = strtolower( (string) $text );
	$text = preg_replace( '/[^\p{L}\p{N}\s]+/u', ' ', $text );
	return array_values( array_filter( preg_split( '/\s+/u', trim( $text ), -1, PREG_SPLIT_NO_EMPTY ) ) );
}

/** Word-set Jaccard similarity, returned as an integer percentage. */
function opd_pc_jaccard( $left, $right ) {
	$left  = array_unique( opd_pc_words_normalized( implode( ' ', (array) $left ) ) );
	$right = array_unique( opd_pc_words_normalized( implode( ' ', (array) $right ) ) );
	if ( ! $left && ! $right ) {
		return 0;
	}
	$union = array_unique( array_merge( $left, $right ) );
	return (int) round( 100 * count( array_intersect( $left, $right ) ) / count( $union ) );
}

/** Text before the first sentence-ending mark. */
function opd_pc_first_sentence( $text ) {
	$text = trim( (string) $text );
	if ( preg_match( '/^(.*?)[.?!]/u', $text, $m ) ) {
		return trim( $m[1] );
	}
	return $text;
}

/** Adjacent word pairs, lowercased and punctuation-free. */
function opd_pc_bigrams( $text ) {
	$words = opd_pc_words_normalized( $text );
	$pairs = array();
	$count = count( $words );
	for ( $i = 0; $i < $count - 1; $i += 1 ) {
		$pairs[] = $words[ $i ] . ' ' . $words[ $i + 1 ];
	}
	return $pairs;
}

function opd_pc_random_base36( $length ) {
	$chars = '0123456789abcdefghijklmnopqrstuvwxyz';
	$out   = '';
	for ( $i = 0; $i < $length; $i += 1 ) {
		$out .= $chars[ function_exists( 'random_int' ) ? random_int( 0, 35 ) : mt_rand( 0, 35 ) ];
	}
	return $out;
}

/**
 * Build the canonical URL slug from post_title.
 *
 * sanitize_title() lowercases and hyphenates the title; then we keep whole
 * words only, stopping before the result would grow past 90 characters. The
 * AI's `slug` field is advisory and never feeds this function.
 */
function opd_pc_slug_from_title( $title ) {
	$slug  = sanitize_title( (string) $title );
	$words = explode( '-', $slug );
	$out   = '';
	foreach ( $words as $word ) {
		if ( '' === $word ) {
			continue;
		}
		$candidate = '' === $out ? $word : $out . '-' . $word;
		if ( opd_pc_char_len( $candidate ) > 90 ) {
			break;
		}
		$out = $candidate;
	}
	return $out;
}

/** Sanitize a slug and make it unique among real product drafts. */
function opd_pc_slug_final_for( $slug, $post_id ) {
	$slug = sanitize_title( $slug );
	if ( '' === $slug ) {
		return array( '', false );
	}

	$taken = function ( $candidate ) use ( $post_id ) {
		$query = new WP_Query(
			array(
				'post_type'      => 'product',
				'post_status'    => array( 'publish', 'draft', 'pending', 'private', 'future' ),
				'name'           => $candidate,
				'post__not_in'   => array( (int) $post_id ),
				'fields'         => 'ids',
				'posts_per_page' => 1,
				'no_found_rows'  => true,
			)
		);
		return ! empty( $query->posts );
	};

	if ( ! $taken( $slug ) ) {
		return array( $slug, false );
	}
	do {
		$candidate = $slug . '-' . opd_pc_random_base36( 4 );
	} while ( $taken( $candidate ) );
	return array( $candidate, true );
}

/**
 * Whether a product post may take part in site-wide duplicate comparisons.
 *
 * WordPress creates an auto-draft on every `post-new.php` visit. Those drafts
 * often carry an empty title or the `Auto Draft` / `自动草稿` placeholder, and
 * must never be compared against real product copy.
 */
function opd_pc_is_comparison_candidate( $post_id ) {
	$post = get_post( (int) $post_id );
	if ( ! $post || 'auto-draft' === $post->post_status ) {
		return false;
	}

	$title = trim( (string) $post->post_title );
	if ( '' === $title ) {
		return false;
	}

	$folded_title = function_exists( 'mb_strtolower' ) ? mb_strtolower( $title, 'UTF-8' ) : strtolower( $title );
	return 'auto draft' !== $folded_title && '自动草稿' !== $folded_title;
}

/** Warn when title / H1 are too close to another product. */
function opd_pc_title_duplicate_warnings( $post_id, $post_title, $h1 ) {
	$posts = get_posts(
		array(
			'post_type'        => 'product',
			'post_status'      => array( 'publish', 'draft', 'pending', 'private', 'future', 'auto-draft' ),
			'numberposts'      => 200,
			'exclude'          => array( (int) $post_id ),
			'fields'           => 'ids',
			'suppress_filters' => false,
		)
	);
	$warnings = array();
	foreach ( $posts as $other_id ) {
		if ( ! opd_pc_is_comparison_candidate( $other_id ) ) {
			continue;
		}
		$other_title = get_the_title( $other_id );
		$similarity  = opd_pc_jaccard( opd_pc_words_normalized( $post_title ), opd_pc_words_normalized( $other_title ) );
		if ( $similarity >= 70 ) {
			$warnings[] = '标题与《' . $other_title . '》相似 ' . $similarity . '%';
		}
		if ( '' !== trim( (string) $h1 ) ) {
			$other_h1   = (string) get_post_meta( $other_id, 'opd_h1', true );
			$similarity = opd_pc_jaccard( opd_pc_words_normalized( $h1 ), opd_pc_words_normalized( $other_h1 ) );
			if ( '' !== trim( $other_h1 ) && $similarity >= 70 ) {
				$warnings[] = 'H1 与《' . $other_title . '》相似 ' . $similarity . '%';
			}
		}
	}
	return $warnings;
}

/** Warn when post_title / h1 / description first sentence read the same. */
function opd_pc_intra_page_warnings( $post_title, $h1, $description ) {
	$parts = array(
		'文章标题'       => $post_title,
		'H1'             => $h1,
		'description 首句' => opd_pc_first_sentence( $description ),
	);
	$keys  = array_keys( $parts );
	$warnings = array();
	for ( $i = 0; $i < count( $keys ); $i += 1 ) {
		for ( $j = $i + 1; $j < count( $keys ); $j += 1 ) {
			$left  = trim( (string) $parts[ $keys[ $i ] ] );
			$right = trim( (string) $parts[ $keys[ $j ] ] );
			if ( '' === $left || '' === $right ) {
				continue;
			}
			$similarity = opd_pc_jaccard( opd_pc_words_normalized( $left ), opd_pc_words_normalized( $right ) );
			if ( $similarity >= 80 ) {
				$warnings[] = '标题/首句重复度过高（' . $similarity . '%）：' . $keys[ $i ] . ' 与 ' . $keys[ $j ];
			}
		}
	}
	return $warnings;
}

/** Warn when the new body is too close to another product in either taxonomy. */
function opd_pc_body_similarity_warning( $post_id, $category, $product_category, $body ) {
	$terms = array();
	foreach ( array( 'industry' => $category, 'product_category' => $product_category ) as $taxonomy => $slug ) {
		if ( '' !== $slug ) {
			$terms[] = array(
				'taxonomy' => $taxonomy,
				'field'    => 'slug',
				'terms'    => $slug,
			);
		}
	}
	if ( ! $terms ) {
		return null;
	}
	$terms['relation'] = 'OR';
	$posts = get_posts(
		array(
			'post_type'        => 'product',
			'post_status'      => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'numberposts'      => 100,
			'exclude'          => array( (int) $post_id ),
			'fields'           => 'ids',
			'tax_query'        => $terms,
			'suppress_filters' => false,
		)
	);

	$current   = opd_pc_bigrams( $body );
	$best      = 0;
	$best_name = '';
	foreach ( $posts as $other_id ) {
		if ( ! opd_pc_is_comparison_candidate( $other_id ) ) {
			continue;
		}
		$other_body = (string) get_post_meta( $other_id, 'opd_description', true );
		foreach ( (array) get_post_meta( $other_id, 'opd_features', true ) as $feature ) {
			if ( is_array( $feature ) && isset( $feature['description'] ) ) {
				$other_body .= ' ' . $feature['description'];
			}
		}
		$similarity = opd_pc_jaccard( $current, opd_pc_bigrams( $other_body ) );
		if ( $similarity > $best ) {
			$best      = $similarity;
			$best_name = get_the_title( $other_id );
		}
	}
	if ( $best >= 65 ) {
		return '与《' . $best_name . '》正文相似度 ' . $best . '%，注意去同质化';
	}
	return null;
}

/** Strict keyword placement check: every keyword must hit all four places. */
function opd_pc_keyword_check( $post_id, $fields ) {
	$keywords = array_values( array_filter( array_map( 'trim', explode( ',', (string) get_post_meta( $post_id, 'opd_keywords', true ) ) ) ) );
	if ( ! $keywords ) {
		return array(
			'errors'   => array(),
			'warnings' => array( '事实卡没有关键词，无法校验' ),
		);
	}

	$errors         = array();
	$warnings       = array();
	$primary        = $keywords[0]; // first keyword from the fact card
	$first_sentence = opd_pc_first_sentence( $fields['description'] );
	$feature_titles = wp_list_pluck( $fields['features'], 'title' );
	$faq_answers    = wp_list_pluck( $fields['faqs'], 'answer' );

	// Primary keyword must hit all four placements.
	if ( false === stripos( $fields['h1'], $primary ) ) {
		$errors[] = '主关键词「' . $primary . '」未出现在 h1';
	}
	if ( false === stripos( $first_sentence, $primary ) ) {
		$errors[] = '主关键词「' . $primary . '」未出现在 description 第一句';
	}
	$feature_hits = 0;
	foreach ( $feature_titles as $title ) {
		if ( false !== stripos( (string) $title, $primary ) ) {
			$feature_hits += 1;
		}
	}
	if ( $feature_hits < 1 ) {
		$errors[] = '主关键词「' . $primary . '」未出现在任何 features[].title';
	}
	$faq_hits = 0;
	foreach ( $faq_answers as $answer ) {
		if ( false !== stripos( (string) $answer, $primary ) ) {
			$faq_hits += 1;
		}
	}
	if ( $faq_hits < 2 ) {
		$errors[] = '主关键词「' . $primary . '」未出现在至少 2 条 faqs[].answer（当前 ' . $faq_hits . ' 条）';
	}

	// Secondary keywords only need one mention somewhere in the page copy.
	$page_text = array(
		$fields['h1'],
		$fields['description'],
	);
	foreach ( $fields['features'] as $feature ) {
		$page_text[] = $feature['title'];
		$page_text[] = $feature['description'];
	}
	foreach ( $fields['faqs'] as $faq ) {
		$page_text[] = $faq['question'];
		$page_text[] = $faq['answer'];
	}
	$page_text = implode( "\n", $page_text );
	foreach ( array_slice( $keywords, 1 ) as $secondary ) {
		if ( false === stripos( $page_text, $secondary ) ) {
			$warnings[] = '次要关键词「' . $secondary . '」未出现在页面中';
		}
	}

	return array( 'errors' => $errors, 'warnings' => $warnings );
}

/**
 * Hard errors must be fixed; soft errors can be force-applied after
 * confirmation. `errors` always keeps the merged list for older callers.
 */
function opd_pc_is_hard_error( $message ) {
	$hard_prefixes = array(
		'未找到 JSON 对象',
		'JSON 解析失败',
		'原始 JSON 缺少顶层字段',
		'缺少必填字段',
		'顶层字段',
		'数组字段为空',
		'分类 slug 不存在',
		'category 只能',
		'product_category 只能',
		'category 必须是',
		'product_category 必须是',
	);
	foreach ( $hard_prefixes as $prefix ) {
		if ( 0 === strpos( $message, $prefix ) ) {
			return true;
		}
	}
	$hard_banned = array( 'in stock', 'ready stock', 'private label', 'free sample', 'free design', '2-day / 2 days' );
	foreach ( $hard_banned as $needle ) {
		if ( false !== strpos( $message, $needle ) ) {
			return true;
		}
	}
	return false;
}

/**
 * Parse + validate without writing anything.
 *
 * @return array{ok:bool,fields:array,warnings:array,errors:array,hard_errors:array,soft_errors:array}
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
		$message = '未找到 JSON 对象：请粘贴一个完整的 {...} JSON。';
		return array(
			'ok'          => false,
			'fields'      => $fields,
			'warnings'    => $warnings,
			'errors'      => array( $message ),
			'hard_errors' => array( $message ),
			'soft_errors' => array(),
		);
	}

	$json = substr( $text, $first, $last - $first + 1 );

	// Decode twice: the object form proves it is {...} rather than [...],
	// including the empty-object case (which then yields missing-field errors).
	$object  = json_decode( $json );
	$decoded = json_decode( $json, true );
	if ( JSON_ERROR_NONE !== json_last_error() || ! $object instanceof stdClass || ! is_array( $decoded ) ) {
		$message = 'JSON 解析失败：' . json_last_error_msg() . '。请确认返回的是单个 JSON 对象。';
		return array(
			'ok'          => false,
			'fields'      => $fields,
			'warnings'    => $warnings,
			'errors'      => array( $message ),
			'hard_errors' => array( $message ),
			'soft_errors' => array(),
		);
	}

	$fields = opd_pc_normalize_fields( $decoded );

	// All 15 top-level keys must be present in the raw reply; no silent defaults.
	$missing_top = array_values( array_diff( opd_pc_contract_keys(), array_keys( $decoded ) ) );
	if ( $missing_top ) {
		$errors[] = '原始 JSON 缺少顶层字段：' . implode( ', ', $missing_top );
	}

	// Array fields must really be arrays, and the four content lists must not
	// be empty. These are hard errors: force cannot invent missing content.
	foreach ( array( 'highlights', 'features', 'specs', 'faqs', 'image_alts', 'internal_links' ) as $key ) {
		if ( array_key_exists( $key, $decoded ) && ! is_array( $decoded[ $key ] ) ) {
			$errors[] = '顶层字段 ' . $key . ' 必须是数组';
		}
	}
	foreach ( array( 'specs', 'features', 'faqs', 'highlights' ) as $key ) {
		if ( array_key_exists( $key, $decoded ) && is_array( $decoded[ $key ] ) && empty( $decoded[ $key ] ) ) {
			$errors[] = '数组字段为空：' . $key . ' 不能为空数组';
		}
	}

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
		$chars = opd_pc_char_len( $highlight );
		if ( $words < 1 || $words > 6 || $chars > 40 ) {
			$errors[] = 'highlights[' . $index . '] 过长：' . $words . ' 词 / ' . $chars . ' 字符，最多 6 词且 40 字符';
		} elseif ( $words > 4 || $chars > 28 ) {
			$warnings[] = 'highlights[' . $index . '] 偏长：' . $words . ' 词 / ' . $chars . ' 字符，建议 2–4 词且不超过 28 字符';
		}
	}
	$features = count( $fields['features'] );
	if ( 4 !== $features ) {
		$errors[] = 'features 数量 ' . $features . '，必须正好 4 条';
	}
	foreach ( $fields['features'] as $index => $feature ) {
		$title = $feature['title'];
		$words = count( opd_pc_word_array( $title ) );
		if ( $words > 4 ) {
			$errors[] = 'features[' . $index . '].title 长度 ' . $words . ' 词，最多 4 词：' . $title;
		}
	}
	$specs = count( $fields['specs'] );
	if ( 10 !== $specs ) {
		$errors[] = 'specs 应为 10 条';
	} else {
		$expected_specs = array( 'Material', 'Thickness', 'Finish', 'Print', 'Hardware', 'MOQ', 'Sample', 'Bulk lead time', 'Packaging', 'Shipping terms' );
		foreach ( $expected_specs as $index => $expected ) {
			$actual = isset( $fields['specs'][ $index ]['label'] ) ? trim( (string) $fields['specs'][ $index ]['label'] ) : '';
			if ( 0 !== strcasecmp( $actual, $expected ) ) {
				$errors[] = 'specs 第 ' . ( $index + 1 ) . ' 行 label 应为 ' . $expected . '，实际为 ' . $actual;
			}
		}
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
		if ( array_key_exists( $field_key, $decoded ) && is_array( $decoded[ $field_key ] ) ) {
			if ( count( $decoded[ $field_key ] ) > 1 ) {
				$errors[] = $field_key . ' 只能有 1 个 slug，实际 ' . count( $decoded[ $field_key ] ) . ' 个';
			} else {
				$errors[] = $field_key . ' 必须是单个 slug 字符串';
			}
		}
		if ( '' === $fields[ $field_key ] ) {
			continue;
		}
		$term = get_term_by( 'slug', $fields[ $field_key ], $taxonomy );
		if ( ! $term || is_wp_error( $term ) ) {
			$errors[] = '分类 slug 不存在于 ' . $taxonomy . ' 分类法（' . $field_key . '）：' . $fields[ $field_key ];
		}
	}

	// The `slug` field is advisory: it must be a non-empty string, but its
	// format or length never blocks the apply. The URL always comes from
	// post_title, then uniquified.
	$title_slug = opd_pc_slug_from_title( $fields['post_title'] );
	list( $final_slug, $slug_conflict ) = opd_pc_slug_final_for( $title_slug, $post_id );
	$fields['slug_final'] = $final_slug;

	$slug_bad_chars = (bool) preg_match( '/[^a-z0-9-]/', $fields['slug'] );
	$slug_too_long  = opd_pc_char_len( $fields['slug'] ) > 90;
	if ( $slug_bad_chars ) {
		$warnings[] = 'slug 字段含非法字符，已忽略并按标题生成：' . $final_slug;
	}
	if ( $slug_too_long ) {
		$warnings[] = 'slug 字段超过 90 字符，已忽略并按标题生成：' . $final_slug;
	}
	if ( ! $slug_bad_chars && ! $slug_too_long && $fields['slug'] !== $title_slug ) {
		$warnings[] = 'slug 字段与标题不一致，已按标题生成：' . $final_slug;
	}
	if ( $slug_conflict ) {
		$warnings[] = 'slug 已被占用，将自动保存为 ' . $final_slug;
	}

	// Banned words / characters, checked across every output string.
	$all_text = opd_pc_collect_text( $fields );
	$banned   = array(
		'/\b2\s*[- ]\s*days?\b/i' => '禁用词：2-day / 2 days（统一写 48 hours）',
		'/\bin stock\b/i'         => '禁用词：in stock',
		'/\bready stock\b/i'      => '禁用词：ready stock',
		'/\bprivate\s+label\b/i'  => '禁用词：private label',
		'/\bfree\s+samples?\b/i'  => '禁用词：free sample / free samples',
		'/\bfree\s+design\b/i'    => '禁用词：free design',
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

	// Strict keyword placement: every fact-card keyword must hit all four spots.
	$keyword_check = opd_pc_keyword_check( $post_id, $fields );
	$errors        = array_merge( $errors, $keyword_check['errors'] );
	$warnings      = array_merge( $warnings, $keyword_check['warnings'] );

	// Anti-duplication warnings (non-blocking).
	$warnings = array_merge( $warnings, opd_pc_title_duplicate_warnings( $post_id, $fields['post_title'], $fields['h1'] ) );
	$warnings = array_merge( $warnings, opd_pc_intra_page_warnings( $fields['post_title'], $fields['h1'], $fields['description'] ) );

	$body_for_match = $fields['description'];
	foreach ( $fields['features'] as $feature ) {
		$body_for_match .= ' ' . $feature['description'];
	}
	$body_warning = opd_pc_body_similarity_warning( $post_id, $fields['category'], $fields['product_category'], $body_for_match );
	if ( null !== $body_warning ) {
		$warnings[] = $body_warning;
	}

	$errors       = array_values( array_unique( $errors ) );
	$hard_errors  = array();
	$soft_errors  = array();
	foreach ( $errors as $message ) {
		if ( opd_pc_is_hard_error( $message ) ) {
			$hard_errors[] = $message;
		} else {
			$soft_errors[] = $message;
		}
	}

	return array(
		'ok'          => empty( $errors ),
		'fields'      => $fields,
		'slug_final'  => $fields['slug_final'],
		'warnings'    => array_values( array_unique( $warnings ) ),
		'errors'      => $errors,
		'hard_errors' => $hard_errors,
		'soft_errors' => $soft_errors,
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
function opd_pc_apply( $post_id, $raw, $confirm_warnings = false, $force = false ) {
	$post_id = (int) $post_id;
	$result  = opd_pc_parse( $post_id, $raw );
	$result['status'] = 200;

	$hard_errors = isset( $result['hard_errors'] ) ? $result['hard_errors'] : $result['errors'];
	$soft_errors = isset( $result['soft_errors'] ) ? $result['soft_errors'] : array();

	// Hard errors can never be bypassed.
	if ( ! empty( $hard_errors ) ) {
		$result['ok']     = false;
		$result['status'] = 400;
		$result['error']  = '存在 ' . count( $hard_errors ) . ' 条硬错误，必须修改后重试。';
		return $result;
	}

	// Soft errors require an explicit force confirmation.
	if ( ! empty( $soft_errors ) && true !== $force ) {
		$result['ok']     = false;
		$result['status'] = 400;
		$result['error']  = '存在 ' . count( $soft_errors ) . ' 条软错误，确认忽略后可强制应用。';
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
	$final_slug = sanitize_title( $fields['slug_final'] );
	if ( '' !== $final_slug ) {
		$postarr['post_name'] = $final_slug;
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
	$result['slug']    = $final_slug;    // the slug actually written
	$result['applied'] = array(
		'post_title'       => $fields['post_title'],
		'slug'             => $final_slug,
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
		array( 'key' => 'slug', 'label' => '原始 slug', 'mode' => 'chars', 'min' => 1, 'max' => 70 ),
		array( 'key' => 'slug_final', 'label' => '最终 slug', 'mode' => 'text', 'min' => 0, 'max' => 0 ),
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
 * AI panel editor state (autosave / backfill)
 * ---------------------------------------------------------------------- */

/**
 * The four AI panel values kept as plain post meta. Deliberately NOT part of
 * opd_fields[] / opd_headless_get_fields(): they record how the final copy was
 * produced, they are not front-end copy fields with word counters.
 */
function opd_pc_ai_state_keys() {
	return array( 'opd_ai_brief', 'opd_ai_facts_prompt', 'opd_ai_detail_prompt', 'opd_ai_raw' );
}

/**
 * Keep newlines and JSON quoting intact. These values are only echoed through
 * esc_textarea(), so no tag stripping here (it would corrupt the raw JSON).
 */
function opd_pc_clean_ai_state( $value ) {
	$value = is_scalar( $value ) ? (string) $value : '';
	return trim( wp_check_invalid_utf8( $value ) );
}

/**
 * Write any supplied AI panel values plus the "saved at" timestamp.
 *
 * @param int   $post_id Product ID.
 * @param array $state   Subset of opd_pc_ai_state_keys() => value.
 * @return array All six values as currently stored.
 */
function opd_pc_save_ai_state( $post_id, $state ) {
	$post_id = (int) $post_id;
	foreach ( opd_pc_ai_state_keys() as $key ) {
		if ( array_key_exists( $key, $state ) ) {
			update_post_meta( $post_id, $key, opd_pc_clean_ai_state( $state[ $key ] ) );
		}
	}
	update_post_meta( $post_id, 'opd_ai_saved_at', current_time( 'mysql' ) );

	return array(
		'opd_ai_brief'         => get_post_meta( $post_id, 'opd_ai_brief', true ),
		'opd_ai_facts_prompt'  => get_post_meta( $post_id, 'opd_ai_facts_prompt', true ),
		'opd_ai_detail_prompt' => get_post_meta( $post_id, 'opd_ai_detail_prompt', true ),
		'opd_ai_raw'           => get_post_meta( $post_id, 'opd_ai_raw', true ),
		'opd_ai_saved_at'      => get_post_meta( $post_id, 'opd_ai_saved_at', true ),
		'opd_ai_applied_at'    => get_post_meta( $post_id, 'opd_ai_applied_at', true ),
	);
}

/** Read the four optional AI panel values from a REST request. */
function opd_pc_ai_state_from_request( $request ) {
	$state = array();
	foreach ( opd_pc_ai_state_keys() as $key ) {
		$value = $request->get_param( $key );
		if ( null !== $value ) {
			$state[ $key ] = wp_unslash( $value );
		}
	}
	return $state;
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
	$ai_state_args = array();
	foreach ( opd_pc_ai_state_keys() as $ai_key ) {
		$ai_state_args[ $ai_key ] = array( 'required' => false );
	}

	register_rest_route(
		'opd/v1',
		'/ai-save',
		array(
			'methods'             => 'POST',
			'callback'            => 'opd_pc_route_ai_save',
			'permission_callback' => 'opd_pc_permission',
			'args'                => array_merge( $post_id_arg, $ai_state_args ),
		)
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
				$ai_state_args,
				array(
					'confirm_warnings' => array(
						'required'          => false,
						'sanitize_callback' => 'rest_sanitize_boolean',
					),
					'force'            => array(
						'required'          => false,
						'sanitize_callback' => 'rest_sanitize_boolean',
					),
				)
			),
		)
	);
}

function opd_pc_route_ai_save( $request ) {
	$saved = opd_pc_save_ai_state(
		(int) $request->get_param( 'post_id' ),
		opd_pc_ai_state_from_request( $request )
	);
	return rest_ensure_response(
		array(
			'ok'       => true,
			'saved_at' => $saved['opd_ai_saved_at'],
			'fields'   => $saved,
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
	$force   = $request->get_param( 'force' );
	$force   = true === $force || 'true' === $force || 1 === $force || '1' === $force;
	$result  = opd_pc_apply( (int) $request->get_param( 'post_id' ), (string) wp_unslash( $request->get_param( 'raw' ) ), $confirm, $force );

	$status = $result['status'];
	if ( 200 === (int) $status && ! empty( $result['ok'] ) ) {
		// A successful "应用到字段" is the moment the auto-draft becomes a real
		// draft, so persist the whole panel state together with the raw JSON.
		$post_id = (int) $request->get_param( 'post_id' );
		$state   = opd_pc_ai_state_from_request( $request );
		$state['opd_ai_raw'] = (string) wp_unslash( $request->get_param( 'raw' ) );
		opd_pc_save_ai_state( $post_id, $state );
		update_post_meta( $post_id, 'opd_ai_applied_at', current_time( 'mysql' ) );
	}

	unset( $result['status'] );
	return new WP_REST_Response( $result, $status );
}
