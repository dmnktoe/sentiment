<?php

declare(strict_types=1);

namespace Sentiment\Headless;

defined('ABSPATH') || exit;

const HTACCESS_MARKER = 'SENTIMENT Headless';
const HTACCESS_RULES = [
    '<IfModule mod_php.c>',
    'php_value upload_max_filesize 64M',
    'php_value post_max_size 64M',
    'php_value memory_limit 256M',
    '</IfModule>',
];

function write_htaccess_rules(array $rules): void
{
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/misc.php';

    $htaccess = get_home_path() . '.htaccess';
    if (is_writable($htaccess) || (!file_exists($htaccess) && is_writable(dirname($htaccess)))) {
        insert_with_markers($htaccess, HTACCESS_MARKER, $rules);
    }
}

register_activation_hook(PLUGIN_FILE, static function (): void {
    global $wp_rewrite;

    if (get_option('permalink_structure') === '') {
        $wp_rewrite->set_permalink_structure('/%postname%/');
    }

    flush_rewrite_rules();
    write_htaccess_rules(HTACCESS_RULES);
});

register_deactivation_hook(PLUGIN_FILE, static function (): void {
    write_htaccess_rules([]);
    flush_rewrite_rules();
});
