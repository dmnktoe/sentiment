<?php
/**
 * Plugin Name: SENTIMENT Headless
 * Description: Runs WordPress as the headless CMS behind the SENTIMENT frontend.
 */

declare(strict_types=1);

namespace Sentiment\Headless;

use WP_Post;
use WP_Term;

defined('ABSPATH') || exit;

const AUTHORS_META_KEY = 'sentiment_authors';
const HOME_PAGE_SLUG = 'home';
const TAXONOMIES = ['category', 'post_tag'];

function frontend_url(string $path = '/'): ?string
{
    $base = rtrim((string) getenv('SENTIMENT_FRONTEND_URL'), '/');

    return $base === '' ? null : $base . $path;
}

function post_path(WP_Post $post): string
{
    if ($post->post_type === 'page') {
        return $post->post_name === HOME_PAGE_SLUG ? '/' : '/' . $post->post_name;
    }

    return '/articles/' . $post->post_name;
}

function term_path(WP_Term $term): string
{
    $segment = $term->taxonomy === 'category' ? 'category' : 'tag';

    return '/articles/' . $segment . '/' . $term->slug;
}

add_action('init', static function (): void {
    foreach (['post', 'page'] as $postType) {
        remove_post_type_support($postType, 'comments');
        remove_post_type_support($postType, 'trackbacks');
    }

    register_post_meta('post', AUTHORS_META_KEY, [
        'type' => 'string',
        'single' => true,
        'default' => '',
        'show_in_rest' => true,
        'sanitize_callback' => 'sanitize_text_field',
        'auth_callback' => static fn (bool $allowed, string $key, int $postId): bool => current_user_can('edit_post', $postId),
    ]);
});

add_action('enqueue_block_editor_assets', static function (): void {
    $screen = get_current_screen();
    if ($screen === null || $screen->post_type !== 'post') {
        return;
    }

    $handle = 'sentiment-authors-panel';
    wp_register_script($handle, false, ['wp-components', 'wp-data', 'wp-editor', 'wp-element', 'wp-plugins'], null, true);
    wp_enqueue_script($handle);
    wp_add_inline_script($handle, (string) file_get_contents(__DIR__ . '/sentiment-headless/authors-panel.js'));
});

add_filter('post_link', static function (string $link, WP_Post $post): string {
    if ($post->post_status !== 'publish') {
        return $link;
    }

    return frontend_url(post_path($post)) ?? $link;
}, 10, 2);

add_filter('page_link', static function (string $link, int $postId): string {
    $post = get_post($postId);
    if (!$post instanceof WP_Post || $post->post_status !== 'publish') {
        return $link;
    }

    return frontend_url(post_path($post)) ?? $link;
}, 10, 2);

add_filter('term_link', static function (string $link, WP_Term $term): string {
    if (!in_array($term->taxonomy, TAXONOMIES, true)) {
        return $link;
    }

    return frontend_url(term_path($term)) ?? $link;
}, 10, 2);

add_action('template_redirect', static function (): void {
    if (is_preview()) {
        return;
    }

    $object = get_queried_object();
    $path = match (true) {
        $object instanceof WP_Post => post_path($object),
        $object instanceof WP_Term && in_array($object->taxonomy, TAXONOMIES, true) => term_path($object),
        default => '/',
    };

    $target = frontend_url($path);
    if ($target !== null) {
        wp_redirect($target, 301, 'SENTIMENT');
        exit;
    }
}, 0);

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

/**
 * @param 'posts'|'pages'|'terms'|'settings' ...$scopes
 */
function queue_revalidation(string ...$scopes): void
{
    static $queued = [];

    if ($queued === []) {
        add_action('shutdown', static function () use (&$queued): void {
            send_revalidation(array_keys($queued));
        });
    }

    foreach ($scopes as $scope) {
        $queued[$scope] = true;
    }
}

/**
 * @param list<string> $scopes
 */
function send_revalidation(array $scopes): void
{
    $url = frontend_url('/api/revalidate');
    $secret = (string) getenv('SENTIMENT_REVALIDATE_SECRET');
    if ($url === null || $secret === '') {
        return;
    }

    $response = wp_remote_post($url, [
        'timeout' => 5,
        'headers' => [
            'Authorization' => 'Bearer ' . $secret,
            'Content-Type' => 'application/json',
        ],
        'body' => wp_json_encode(['scopes' => $scopes]),
    ]);

    $status = wp_remote_retrieve_response_code($response);
    if (is_wp_error($response) || $status !== 200) {
        $reason = is_wp_error($response) ? $response->get_error_message() : 'HTTP ' . $status;
        error_log(sprintf('[sentiment] Revalidation of %s failed: %s', implode(', ', $scopes), $reason));
    }
}

function scope_for_post(WP_Post $post): ?string
{
    return match ($post->post_type) {
        'post' => 'posts',
        'page' => 'pages',
        default => null,
    };
}

add_action('wp_after_insert_post', static function (int $postId, WP_Post $post, bool $update, ?WP_Post $before): void {
    $scope = scope_for_post($post);
    $wasPublished = $before instanceof WP_Post && $before->post_status === 'publish';

    if ($scope !== null && ($post->post_status === 'publish' || $wasPublished)) {
        queue_revalidation($scope);
    }
}, 10, 4);

add_action('deleted_post', static function (int $postId, WP_Post $post): void {
    $scope = scope_for_post($post);

    if ($scope !== null && $post->post_status === 'publish') {
        queue_revalidation($scope);
    }
}, 10, 2);

function revalidate_terms(int $termId, int $ttId, string $taxonomy): void
{
    if (in_array($taxonomy, TAXONOMIES, true)) {
        queue_revalidation('terms', 'posts');
    }
}
add_action('saved_term', __NAMESPACE__ . '\\revalidate_terms', 10, 3);
add_action('delete_term', __NAMESPACE__ . '\\revalidate_terms', 10, 3);

add_action('update_option_blogname', static fn () => queue_revalidation('settings'));
add_action('update_option_blogdescription', static fn () => queue_revalidation('settings'));
