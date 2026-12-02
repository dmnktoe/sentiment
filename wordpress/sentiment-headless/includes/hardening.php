<?php

declare(strict_types=1);

namespace Sentiment\Headless;

defined('ABSPATH') || exit;

if (!defined('DISALLOW_FILE_EDIT')) {
    define('DISALLOW_FILE_EDIT', true);
}

add_filter('xmlrpc_enabled', '__return_false');
add_filter('xmlrpc_methods', '__return_empty_array');
add_filter('wp_sitemaps_enabled', '__return_false');
remove_action('rest_api_init', 'wp_oembed_register_route');
add_filter('comments_open', '__return_false');
add_filter('pings_open', '__return_false');

add_filter('wp_headers', static function (array $headers): array {
    unset($headers['X-Pingback']);

    return $headers;
});

add_filter('rest_endpoints', static function (array $endpoints): array {
    if (is_user_logged_in()) {
        return $endpoints;
    }

    foreach (array_keys($endpoints) as $route) {
        if (str_starts_with($route, '/wp/v2/users') || str_starts_with($route, '/wp/v2/comments')) {
            unset($endpoints[$route]);
        }
    }

    return $endpoints;
});

add_action('admin_menu', static function (): void {
    remove_menu_page('edit-comments.php');
});

add_action('admin_bar_menu', static function (\WP_Admin_Bar $bar): void {
    $bar->remove_node('comments');
}, 100);
