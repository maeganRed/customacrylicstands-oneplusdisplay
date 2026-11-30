<?php
/**
 * Plugin Name: OPD Headless
 * Description: Content model for the OPD headless CMS: products, case studies, display types and industries, exposed over the REST API.
 * Version:     1.0.0
 * Author:      OPD
 * License:     GPL-2.0-or-later
 * Text Domain: opd-headless
 *
 * The plugin is path-agnostic: it uses plugin_dir_path()/plugins_url() only,
 * so the same folder works locally (symlinked from Windows) and on a server.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'OPD_HEADLESS_VERSION', '1.0.0' );
define( 'OPD_HEADLESS_DIR', plugin_dir_path( __FILE__ ) );
define( 'OPD_HEADLESS_URL', plugin_dir_url( __FILE__ ) );

require_once OPD_HEADLESS_DIR . 'inc/content-types.php';
require_once OPD_HEADLESS_DIR . 'inc/meta.php';
require_once OPD_HEADLESS_DIR . 'inc/site-facts.php';
require_once OPD_HEADLESS_DIR . 'inc/product-copy.php';
require_once OPD_HEADLESS_DIR . 'inc/metaboxes.php';
require_once OPD_HEADLESS_DIR . 'inc/revalidate.php';
require_once OPD_HEADLESS_DIR . 'inc/admin-bar.php';
require_once OPD_HEADLESS_DIR . 'inc/admin-columns.php';
require_once OPD_HEADLESS_DIR . 'inc/inquiry-settings.php';
require_once OPD_HEADLESS_DIR . 'inc/inquiry-cpt.php';
require_once OPD_HEADLESS_DIR . 'inc/inquiry-rest.php';
