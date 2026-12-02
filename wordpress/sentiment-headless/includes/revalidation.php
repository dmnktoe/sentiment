<?php

declare(strict_types=1);

namespace Sentiment\Headless;

use WP_Post;

defined('ABSPATH') || exit;

const LAST_REVALIDATION_OPTION = 'sentiment_headless_last_revalidation';
const SCOPES = ['posts', 'pages', 'terms', 'settings'];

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
 * @return array{ok: bool, message: string}
 */
function send_revalidation(array $scopes): array
{
    $url = frontend_url('/api/revalidate');
    $secret = revalidate_secret();
    if ($url === null || $secret === '') {
        return ['ok' => false, 'message' => 'Frontend URL or revalidation secret is not configured.'];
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
    $ok = !is_wp_error($response) && $status === 200;
    $message = match (true) {
        is_wp_error($response) => $response->get_error_message(),
        $ok => 'OK',
        default => 'HTTP ' . $status,
    };

    update_option(LAST_REVALIDATION_OPTION, [
        'time' => time(),
        'scopes' => $scopes,
        'ok' => $ok,
        'message' => $message,
    ], false);

    if (!$ok) {
        error_log(sprintf('[sentiment] Revalidation of %s failed: %s', implode(', ', $scopes), $message));
    }

    return ['ok' => $ok, 'message' => $message];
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

function revalidate_media(): void
{
    queue_revalidation('posts', 'pages');
}
add_action('attachment_updated', __NAMESPACE__ . '\\revalidate_media');
add_action('delete_attachment', __NAMESPACE__ . '\\revalidate_media');

function revalidate_media_meta(int $metaId, int $postId, string $metaKey): void
{
    if ($metaKey === '_wp_attachment_image_alt') {
        revalidate_media();
    }
}
add_action('added_post_meta', __NAMESPACE__ . '\\revalidate_media_meta', 10, 3);
add_action('updated_post_meta', __NAMESPACE__ . '\\revalidate_media_meta', 10, 3);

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
