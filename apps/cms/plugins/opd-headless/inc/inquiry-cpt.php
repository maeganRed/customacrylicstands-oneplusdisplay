<?php
/**
 * Private CPT for archived website inquiries.
 *
 * The post type is deliberately absent from the front end and from the public
 * REST API: it holds customer contact details. It is only reachable from the
 * "询盘留言" admin menu, where an administrator can browse every message,
 * its meta fields and the files that came with it.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/* ------------------------------------------------------------------------- *
 * Registration
 * ------------------------------------------------------------------------- */

add_action( 'init', 'opd_inquiry_register_cpt' );

function opd_inquiry_register_cpt() {
	register_post_type(
		'opd_inquiry',
		array(
			'labels'              => array(
				'name'               => __( '询盘留言', 'opd-headless' ),
				'singular_name'      => __( '询盘留言', 'opd-headless' ),
				'menu_name'          => __( '询盘留言', 'opd-headless' ),
				'all_items'          => __( '全部留言', 'opd-headless' ),
				'edit_item'          => __( '查看留言', 'opd-headless' ),
				'view_item'          => __( '查看留言', 'opd-headless' ),
				'search_items'       => __( '搜索留言', 'opd-headless' ),
				'not_found'          => __( '没有找到留言', 'opd-headless' ),
				'not_found_in_trash' => __( '回收站里没有留言', 'opd-headless' ),
			),
			'public'              => false,
			'publicly_queryable'  => false,
			'exclude_from_search' => true,
			'show_ui'             => true,
			'show_in_menu'        => true,
			'show_in_nav_menus'   => false,
			'show_in_rest'        => false,
			'rewrite'             => false,
			'query_var'           => false,
			'has_archive'         => false,
			'menu_position'       => 25,
			'menu_icon'           => 'dashicons-email-alt2',
			'capability_type'     => 'post',
			'map_meta_cap'        => true,
			'supports'            => array( 'title' ),
		)
	);
}

/* ------------------------------------------------------------------------- *
 * List table
 * ------------------------------------------------------------------------- */

add_filter( 'manage_opd_inquiry_posts_columns', 'opd_inquiry_columns' );

function opd_inquiry_columns( $columns ) {
	return array(
		'cb'              => isset( $columns['cb'] ) ? $columns['cb'] : '<input type="checkbox" />',
		'opd_inq_name'    => __( '姓名', 'opd-headless' ),
		'opd_inq_email'   => __( '邮箱', 'opd-headless' ),
		'opd_inq_company' => __( '公司', 'opd-headless' ),
		'opd_inq_source'  => __( '来源', 'opd-headless' ),
		'opd_inq_files'   => __( '附件', 'opd-headless' ),
		'opd_inq_mail'    => __( '邮件', 'opd-headless' ),
		'date'            => __( '时间', 'opd-headless' ),
	);
}

add_action( 'manage_opd_inquiry_posts_custom_column', 'opd_inquiry_render_column', 10, 2 );

function opd_inquiry_render_column( $column, $post_id ) {
	switch ( $column ) {
		case 'opd_inq_name':
			$read  = '1' === (string) get_post_meta( $post_id, 'opd_inq_read', true );
			$tag   = $read ? 'span' : 'strong';
			$dot   = $read
				? ''
				: '<span class="opd-inq-dot" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#d63638;margin-right:6px;vertical-align:middle" aria-label="' . esc_attr__( '未读', 'opd-headless' ) . '"></span>';
			$class = 'opd-inq-name' . ( $read ? '' : ' opd-inq-unread' );
			echo '<' . $tag . ' class="' . esc_attr( $class ) . '">' . $dot;
			echo '<a href="' . esc_url( get_edit_post_link( $post_id ) ) . '">' . esc_html( get_the_title( $post_id ) ) . '</a>';
			echo '</' . $tag . '>';
			break;

		case 'opd_inq_email':
			echo esc_html( (string) get_post_meta( $post_id, 'opd_inq_email', true ) );
			break;

		case 'opd_inq_company':
			echo esc_html( (string) get_post_meta( $post_id, 'opd_inq_company', true ) );
			break;

		case 'opd_inq_source':
			echo esc_html( (string) get_post_meta( $post_id, 'opd_inq_source', true ) );
			break;

		case 'opd_inq_files':
			$ids = get_children(
				array(
					'post_parent' => $post_id,
					'post_type'   => 'attachment',
					'numberposts' => -1,
					'fields'      => 'ids',
				)
			);
			$count = count( $ids );
			if ( $count > 0 ) {
				echo '&#128206; ' . (int) $count; // 📎
			} else {
				echo '&mdash;';
			}
			break;

		case 'opd_inq_mail':
			$mail = (string) get_post_meta( $post_id, 'opd_inq_mail', true );
			if ( 'sent' === $mail ) {
				echo '<span style="color:#008a20;font-weight:600">' . esc_html__( '已发送', 'opd-headless' ) . '</span>';
			} elseif ( 'failed' === $mail ) {
				echo '<span style="color:#d63638;font-weight:600">' . esc_html__( '发送失败', 'opd-headless' ) . '</span>';
			} else {
				echo '&mdash;';
			}
			break;
	}
}

/** Newest first, without forcing a sort the administrator already chose. */
add_action( 'admin_init', 'opd_inquiry_default_order' );

function opd_inquiry_default_order() {
	if ( ! isset( $_GET['post_type'] ) ) {
		return;
	}
	$post_type = sanitize_key( wp_unslash( $_GET['post_type'] ) );
	if ( 'opd_inquiry' !== $post_type ) {
		return;
	}
	if ( isset( $_GET['orderby'] ) || isset( $_GET['order'] ) ) {
		return;
	}
	$_GET['orderby'] = 'date';
	$_GET['order']   = 'DESC';
}

/** Search the list by name, e-mail or company. */
add_filter( 'posts_search', 'opd_inquiry_posts_search', 10, 2 );

function opd_inquiry_posts_search( $search, $wp_query ) {
	if ( ! is_admin() || ! ( $wp_query instanceof WP_Query ) || ! $wp_query->is_search() ) {
		return $search;
	}
	if ( 'opd_inquiry' !== $wp_query->get( 'post_type' ) ) {
		return $search;
	}
	$term = $wp_query->get( 's' );
	if ( ! is_string( $term ) || '' === trim( $term ) ) {
		return $search;
	}

	global $wpdb;
	$like = '%' . $wpdb->esc_like( trim( $term ) ) . '%';
	return $wpdb->prepare(
		" AND ( {$wpdb->posts}.post_title LIKE %s OR {$wpdb->posts}.ID IN ( SELECT pm.post_id FROM {$wpdb->postmeta} pm WHERE pm.meta_key IN ('opd_inq_email','opd_inq_company') AND pm.meta_value LIKE %s ) )",
		$like,
		$like
	);
}

/* ------------------------------------------------------------------------- *
 * Unread state
 * ------------------------------------------------------------------------- */

/** Opening the edit screen counts as reading the message. */
add_action( 'admin_init', 'opd_inquiry_mark_as_read' );

function opd_inquiry_mark_as_read() {
	$post_id = isset( $_GET['post'] ) ? (int) $_GET['post'] : 0;
	$action  = isset( $_GET['action'] ) ? sanitize_key( wp_unslash( $_GET['action'] ) ) : '';
	if ( ! $post_id || 'edit' !== $action || 'opd_inquiry' !== get_post_type( $post_id ) ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	if ( '1' === (string) get_post_meta( $post_id, 'opd_inq_read', true ) ) {
		return;
	}
	update_post_meta( $post_id, 'opd_inq_read', '1' );
}

/** Unread badge next to the top-level "询盘留言" menu item. */
add_action( 'admin_menu', 'opd_inquiry_menu_badge', 99 );

function opd_inquiry_menu_badge() {
	global $menu;
	if ( ! is_array( $menu ) ) {
		return;
	}

	$ids = get_posts(
		array(
			'post_type'      => 'opd_inquiry',
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'numberposts'    => -1,
			'meta_key'       => 'opd_inq_read', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
			'meta_value'     => '0',            // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value
		)
	);
	$count = count( $ids );
	if ( $count < 1 ) {
		return;
	}

	foreach ( $menu as $index => $item ) {
		if ( isset( $item[2] ) && 'edit.php?post_type=opd_inquiry' === $item[2] ) {
			$menu[ $index ][0] .= ' <span class="awaiting-mod count-' . (int) $count . '"><span class="pending-count" aria-hidden="true">' . (int) $count . '</span></span>';
			break;
		}
	}
}

/* ------------------------------------------------------------------------- *
 * Read-only detail metaboxes
 * ------------------------------------------------------------------------- */

add_action( 'add_meta_boxes', 'opd_inquiry_add_detail_boxes' );

function opd_inquiry_add_detail_boxes() {
	add_meta_box(
		'opd_inq_customer',
		__( 'A. 客户信息', 'opd-headless' ),
		'opd_inquiry_render_customer_box',
		'opd_inquiry',
		'normal',
		'high'
	);
	add_meta_box(
		'opd_inq_message',
		__( 'B. 留言内容', 'opd-headless' ),
		'opd_inquiry_render_message_box',
		'opd_inquiry',
		'normal',
		'high'
	);
	add_meta_box(
		'opd_inq_attachments',
		__( 'C. 附件', 'opd-headless' ),
		'opd_inquiry_render_attachments_box',
		'opd_inquiry',
		'normal',
		'high'
	);
}

function opd_inquiry_detail_rows( $post ) {
	$mail = (string) get_post_meta( $post->ID, 'opd_inq_mail', true );
	if ( 'sent' === $mail ) {
		$mail_label = __( '已发送', 'opd-headless' );
	} elseif ( 'failed' === $mail ) {
		$mail_label = __( '发送失败', 'opd-headless' );
	} else {
		$mail_label = '—';
	}

	return array(
		__( '姓名', 'opd-headless' )       => get_the_title( $post ),
		__( '邮箱', 'opd-headless' )       => (string) get_post_meta( $post->ID, 'opd_inq_email', true ),
		__( '公司', 'opd-headless' )       => (string) get_post_meta( $post->ID, 'opd_inq_company', true ),
		__( 'WhatsApp', 'opd-headless' )   => (string) get_post_meta( $post->ID, 'opd_inq_whatsapp', true ),
		__( '来源', 'opd-headless' )       => (string) get_post_meta( $post->ID, 'opd_inq_source', true ),
		__( '页面 URL', 'opd-headless' )   => (string) get_post_meta( $post->ID, 'opd_inq_page_url', true ),
		__( '时间', 'opd-headless' )       => get_the_date( 'Y-m-d H:i:s', $post ) . ' ' . get_the_time( 'T', $post ),
		__( 'IP', 'opd-headless' )         => (string) get_post_meta( $post->ID, 'opd_inq_ip', true ),
		__( '邮件状态', 'opd-headless' )   => $mail_label,
	);
}

function opd_inquiry_render_customer_box( $post ) {
	echo '<table class="form-table opd-inq-detail" style="margin:0">';
	echo '<tbody>';
	foreach ( opd_inquiry_detail_rows( $post ) as $label => $value ) {
		echo '<tr>';
		echo '<th scope="row" style="width:140px;padding:8px 12px 8px 0;vertical-align:top">' . esc_html( $label ) . '</th>';
		echo '<td style="padding:8px 0;word-break:break-word">' . esc_html( $value ) . '</td>';
		echo '</tr>';
	}
	echo '</tbody>';
	echo '</table>';
}

function opd_inquiry_render_message_box( $post ) {
	$message = (string) get_post_meta( $post->ID, 'opd_inq_message', true );
	if ( '' === $message ) {
		echo '<p>' . esc_html__( '（无留言内容）', 'opd-headless' ) . '</p>';
		return;
	}
	echo '<pre style="white-space:pre-wrap;font-family:inherit;margin:0">' . esc_html( $message ) . '</pre>';
}

function opd_inquiry_render_attachments_box( $post ) {
	$ids = get_post_meta( $post->ID, 'opd_inq_files', true );
	if ( ! is_array( $ids ) || empty( $ids ) ) {
		echo '<p>' . esc_html__( '—', 'opd-headless' ) . '</p>';
		return;
	}

	foreach ( $ids as $attachment_id ) {
		$attachment_id = (int) $attachment_id;
		$file          = get_attached_file( $attachment_id );
		$url           = wp_get_attachment_url( $attachment_id );
		if ( ! $url ) {
			continue;
		}
		$name = $file ? basename( $file ) : (string) get_the_title( $attachment_id );
		$size = ( $file && file_exists( $file ) ) ? filesize( $file ) : 0;

		echo '<div class="opd-inq-file" style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #f0f0f1">';
		if ( wp_attachment_is_image( $attachment_id ) ) {
			echo '<a href="' . esc_url( $url ) . '" target="_blank" rel="noopener noreferrer">';
			echo wp_get_attachment_image( $attachment_id, 'thumbnail', false, array( 'style' => 'width:64px;height:64px;object-fit:cover' ) );
			echo '</a>';
		}
		echo '<a href="' . esc_url( $url ) . '" target="_blank" rel="noopener noreferrer">' . esc_html( $name ) . '</a>';
		echo '<span style="color:#646970">' . ( $size ? esc_html( size_format( $size ) ) : '&mdash;' ) . '</span>';
		echo '</div>';
	}
}
