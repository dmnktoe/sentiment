<?php

declare(strict_types=1);

namespace Sentiment\Headless;

use WP_Post;
use WP_Term;

defined('ABSPATH') || exit;

const HOME_PAGE_SLUG = 'home';
const TAXONOMIES = ['category', 'post_tag'];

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
        is_front_page() => null,
        $object instanceof WP_Post && $object->post_status === 'publish' => post_path($object),
        $object instanceof WP_Term && in_array($object->taxonomy, TAXONOMIES, true) => term_path($object),
        default => null,
    };

    $target = $path === null ? null : frontend_url($path);
    wp_safe_redirect($target ?? admin_url(), 302, 'SENTIMENT');
    exit;
}, 0);

add_filter('allowed_redirect_hosts', static function (array $hosts): array {
    $host = wp_parse_url((string) frontend_url('/'), PHP_URL_HOST);

    return is_string($host) ? [...$hosts, $host] : $hosts;
});
