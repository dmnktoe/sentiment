<?php
/**
 * Plugin Name:       SENTIMENT Headless
 * Description:       Runs WordPress as the headless CMS behind the SENTIMENT frontend.
 * Version:           1.2.0
 * Requires at least: 6.6
 * Requires PHP:      8.1
 * Author:            SENTIMENT
 * License:           MIT
 * Text Domain:       sentiment-headless
 * Domain Path:       /languages
 */

declare(strict_types=1);

namespace Sentiment\Headless;

defined('ABSPATH') || exit;

const VERSION = '1.2.0';
const PLUGIN_FILE = __FILE__;

add_action('init', static function (): void {
    load_plugin_textdomain('sentiment-headless', false, dirname(plugin_basename(PLUGIN_FILE)) . '/languages');
});

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/branding.php';
require_once __DIR__ . '/includes/content.php';
require_once __DIR__ . '/includes/editor.php';
require_once __DIR__ . '/includes/frontend.php';
require_once __DIR__ . '/includes/hardening.php';
require_once __DIR__ . '/includes/preview.php';
require_once __DIR__ . '/includes/revalidation.php';
require_once __DIR__ . '/includes/setup.php';

if (is_admin()) {
    require_once __DIR__ . '/includes/settings.php';
}
