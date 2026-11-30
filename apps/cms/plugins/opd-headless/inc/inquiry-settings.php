<?php
/**
 * Inquiry e-mail settings.
 *
 * The recipient and the sender display name are editable in WP admin and
 * exposed over a small public REST route for the Astro /api/inquiry handler.
 * SMTP host / port / account / password deliberately stay in the Astro
 * server's .env: this file never reads, stores or returns any credential.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'OPD_INQUIRY_OPTION', 'opd_inquiry_settings' );
define( 'OPD_INQUIRY_GROUP', 'opd_inquiry_settings_group' );
define( 'OPD_INQUIRY_PAGE', 'opd-inquiry-settings' );
define( 'OPD_INQUIRY_KEY_OPTION', 'opd_inquiry_ingest_key' );

/**
 * Read-only accessor used by the ingest route. The value is created lazily on
 * the first visit to the settings page, never hard-coded in a file.
 */
function opd_inquiry_get_ingest_key() {
	return (string) get_option( OPD_INQUIRY_KEY_OPTION, '' );
}

function opd_inquiry_ensure_ingest_key() {
	$key = opd_inquiry_get_ingest_key();
	if ( '' === $key ) {
		$key = wp_generate_password( 40, false );
		update_option( OPD_INQUIRY_KEY_OPTION, $key, 'no' );
	}
	return $key;
}

/** Prefill for the display-name field on a fresh install. */
function opd_inquiry_default_from_name() {
	return '一加展示-亚克力PVC网站询盘留言';
}

/**
 * Deploy-time default for the recipient. Empty means: let the Astro handler
 * fall back to .env MAIL_TO. Kept as an option so it can be set without code.
 */
function opd_inquiry_default_to() {
	return trim( (string) get_option( 'opd_inquiry_default_to', '' ) );
}

/** Defensive read: the option may be missing or corrupted. */
function opd_inquiry_get_settings() {
	$settings = get_option( OPD_INQUIRY_OPTION, array() );
	return is_array( $settings ) ? $settings : array();
}

/** Sanitize the two text fields before they reach the database. */
function opd_inquiry_sanitize_settings( $input ) {
	$input = is_array( $input ) ? wp_unslash( $input ) : array();
	return array(
		'to'        => isset( $input['to'] ) ? sanitize_text_field( (string) $input['to'] ) : '',
		'from_name' => isset( $input['from_name'] ) ? sanitize_text_field( (string) $input['from_name'] ) : '',
	);
}

/* ------------------------------------------------------------------------- *
 * Settings page: 设置 → 询盘设置
 * ------------------------------------------------------------------------- */

add_action( 'admin_menu', 'opd_inquiry_add_admin_page' );

function opd_inquiry_add_admin_page() {
	add_options_page(
		__( '询盘设置', 'opd-headless' ),
		__( '询盘设置', 'opd-headless' ),
		'manage_options',
		OPD_INQUIRY_PAGE,
		'opd_inquiry_render_settings_page'
	);
}

add_action( 'admin_init', 'opd_inquiry_register_settings' );

function opd_inquiry_register_settings() {
	register_setting(
		OPD_INQUIRY_GROUP,
		OPD_INQUIRY_OPTION,
		array(
			'type'              => 'array',
			'sanitize_callback' => 'opd_inquiry_sanitize_settings',
			'default'           => array(
				'to'        => '',
				'from_name' => '',
			),
		)
	);

	add_settings_section(
		'opd_inquiry_section',
		__( '询盘邮件', 'opd-headless' ),
		'opd_inquiry_section_hint',
		OPD_INQUIRY_PAGE
	);
	add_settings_field(
		'opd_inquiry_to',
		__( '收件邮箱', 'opd-headless' ),
		'opd_inquiry_field_to',
		OPD_INQUIRY_PAGE,
		'opd_inquiry_section'
	);
	add_settings_field(
		'opd_inquiry_from_name',
		__( '发件人昵称', 'opd-headless' ),
		'opd_inquiry_field_from_name',
		OPD_INQUIRY_PAGE,
		'opd_inquiry_section'
	);

	add_settings_section(
		'opd_inquiry_key_section',
		__( '询盘入库接口', 'opd-headless' ),
		'__return_false',
		OPD_INQUIRY_PAGE
	);
	add_settings_field(
		'opd_inquiry_key',
		__( '接口密钥', 'opd-headless' ),
		'opd_inquiry_field_key',
		OPD_INQUIRY_PAGE,
		'opd_inquiry_key_section'
	);
}

function opd_inquiry_section_hint() {
	echo '<p class="description">' . esc_html__( 'SMTP 账号密码不在这里设置，放在服务器的 .env 文件中。', 'opd-headless' ) . '</p>';
}

function opd_inquiry_field_to() {
	$settings = opd_inquiry_get_settings();
	$value    = isset( $settings['to'] ) ? (string) $settings['to'] : '';
	if ( '' === $value ) {
		$value = opd_inquiry_default_to();
	}
	echo '<input type="text" name="opd_inquiry_settings[to]" value="' . esc_attr( $value ) . '" class="regular-text" placeholder="name@example.com, second@example.com" />';
	echo '<p class="description">' . esc_html__( '多个邮箱用英文逗号分隔；留空则使用服务器 .env 的 MAIL_TO。', 'opd-headless' ) . '</p>';
}

function opd_inquiry_field_from_name() {
	$settings = opd_inquiry_get_settings();
	$value    = isset( $settings['from_name'] ) ? (string) $settings['from_name'] : '';
	if ( '' === $value ) {
		$value = opd_inquiry_default_from_name();
	}
	echo '<input type="text" name="opd_inquiry_settings[from_name]" value="' . esc_attr( $value ) . '" class="regular-text" />';
	echo '<p class="description">' . esc_html__( '留空则使用服务器 .env 的 MAIL_FROM_NAME。', 'opd-headless' ) . '</p>';
}

/** Ingest key: created on first settings-page visit, shown read-only. */
function opd_inquiry_field_key() {
	$key       = opd_inquiry_ensure_ingest_key();
	$regen_url = wp_nonce_url(
		admin_url( 'admin-post.php?action=opd_inquiry_regen_key' ),
		'opd_inquiry_regen_key'
	);
	echo '<input type="text" readonly="readonly" class="regular-text" value="' . esc_attr( $key ) . '" onclick="this.select()" aria-label="' . esc_attr__( '接口密钥', 'opd-headless' ) . '" />';
	echo ' <a class="button" href="' . esc_url( $regen_url ) . '">' . esc_html__( '重新生成', 'opd-headless' ) . '</a>';
	echo '<p class="description">' . esc_html__( 'Astro 端用 X-OPD-Key 请求头携带此密钥；重新生成后请同步更新服务器 .env 的 WP_INQUIRY_KEY。', 'opd-headless' ) . '</p>';
}

add_action( 'admin_post_opd_inquiry_regen_key', 'opd_inquiry_regen_key' );

function opd_inquiry_regen_key() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( '权限不足。', 'opd-headless' ) );
	}
	check_admin_referer( 'opd_inquiry_regen_key' );
	update_option( OPD_INQUIRY_KEY_OPTION, wp_generate_password( 40, false ), 'no' );
	wp_safe_redirect( admin_url( 'options-general.php?page=' . OPD_INQUIRY_PAGE . '&opd-key-regenerated=1' ) );
	exit;
}

function opd_inquiry_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	if ( isset( $_GET['settings-updated'] ) && 'true' === (string) $_GET['settings-updated'] ) {
		echo '<div class="notice notice-success is-dismissible"><p>' . esc_html__( '询盘设置已保存。', 'opd-headless' ) . '</p></div>';
	}
	if ( isset( $_GET['opd-key-regenerated'] ) && '1' === sanitize_text_field( wp_unslash( $_GET['opd-key-regenerated'] ) ) ) {
		echo '<div class="notice notice-warning is-dismissible"><p>' . esc_html__( '接口密钥已重新生成，请同步更新服务器 .env 的 WP_INQUIRY_KEY。', 'opd-headless' ) . '</p></div>';
	}

	echo '<div class="wrap">';
	echo '<h1>' . esc_html__( '询盘设置', 'opd-headless' ) . '</h1>';
	settings_errors( OPD_INQUIRY_GROUP );
	echo '<form method="post" action="options.php">';
	settings_fields( OPD_INQUIRY_GROUP );
	do_settings_sections( OPD_INQUIRY_PAGE );
	submit_button();
	echo '</form>';
	echo '</div>';
}

/* ------------------------------------------------------------------------- *
 * Public REST route: GET /wp-json/opd/v1/inquiry-settings
 * Returns only the two editable values — never any SMTP credential.
 * ------------------------------------------------------------------------- */

add_action( 'rest_api_init', 'opd_inquiry_register_rest_route' );

function opd_inquiry_register_rest_route() {
	register_rest_route(
		'opd/v1',
		'/inquiry-settings',
		array(
			'methods'             => 'GET',
			'callback'            => 'opd_inquiry_rest_settings',
			'permission_callback' => '__return_true',
		)
	);
}

function opd_inquiry_rest_settings() {
	$settings  = opd_inquiry_get_settings();
	$to        = isset( $settings['to'] ) ? trim( (string) $settings['to'] ) : '';
	if ( '' === $to ) {
		$to = opd_inquiry_default_to();
	}
	$from_name = isset( $settings['from_name'] ) ? trim( (string) $settings['from_name'] ) : '';

	return rest_ensure_response(
		array(
			'to'        => $to,
			'from_name' => $from_name,
		)
	);
}
