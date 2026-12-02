<?php

declare(strict_types=1);

namespace Sentiment\Headless;

use WP_Error;
use WP_Post;
use WP_REST_Posts_Controller;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Term;

defined('ABSPATH') || exit;

const PREVIEW_LIFETIME = DAY_IN_SECONDS;

function preview_key(): string
{
    return hash_hmac('sha256', 'sentiment-preview', revalidate_secret(), true);
}

function preview_url(WP_Post $post): ?string
{
    if (revalidate_secret() === '') {
        return null;
    }

    $expires = time() + PREVIEW_LIFETIME;
    $signature = hash_hmac('sha256', $post->ID . '.' . $expires, preview_key());

    return frontend_url('/preview/' . $post->ID . '?' . http_build_query([
        'expires' => $expires,
        'signature' => $signature,
    ]));
}

add_filter('preview_post_link', static function (string $link, WP_Post $post): string {
    return $post->post_type === 'post' ? (preview_url($post) ?? $link) : $link;
}, 10, 2);

add_action('rest_api_init', static function (): void {
    register_rest_route('sentiment/v1', '/preview/(?P<id>\d+)', [
        'methods' => WP_REST_Server::READABLE,
        'callback' => __NAMESPACE__ . '\\rest_preview',
        'permission_callback' => __NAMESPACE__ . '\\can_read_preview',
        'args' => ['id' => ['type' => 'integer', 'required' => true]],
    ]);
});

function can_read_preview(WP_REST_Request $request): bool
{
    $secret = revalidate_secret();

    return $secret !== '' && hash_equals('Bearer ' . $secret, (string) $request->get_header('authorization'));
}

function latest_autosave(WP_Post $post): ?WP_Post
{
    $autosave = wp_get_post_autosave($post->ID);

    return $autosave instanceof WP_Post && $autosave->post_modified_gmt > $post->post_modified_gmt ? $autosave : null;
}

/**
 * @return list<array<string, mixed>>
 */
function preview_featured_media(WP_Post $post): array
{
    $id = (int) get_post_thumbnail_id($post);
    $image = $id ? wp_get_attachment_image_src($id, 'full') : false;
    if (!$image) {
        return [];
    }

    return [[
        'id' => $id,
        'source_url' => $image[0],
        'alt_text' => (string) get_post_meta($id, '_wp_attachment_image_alt', true),
        'media_details' => ['width' => (int) $image[1], 'height' => (int) $image[2]],
    ]];
}

/**
 * @return list<array{id: int, name: string, slug: string, taxonomy: string}>
 */
function preview_terms(WP_Post $post, string $taxonomy): array
{
    $terms = wp_get_post_terms($post->ID, $taxonomy);
    if (!is_array($terms)) {
        return [];
    }

    return array_map(static fn (WP_Term $term): array => [
        'id' => $term->term_id,
        'name' => $term->name,
        'slug' => $term->slug,
        'taxonomy' => $term->taxonomy,
    ], $terms);
}

function rest_preview(WP_REST_Request $request): WP_REST_Response|WP_Error
{
    $post = get_post((int) $request['id']);
    if (!$post instanceof WP_Post || $post->post_type !== 'post' || in_array($post->post_status, ['trash', 'auto-draft'], true)) {
        return new WP_Error('sentiment_preview_not_found', 'Not found.', ['status' => 404]);
    }

    $postRequest = new WP_REST_Request('GET', '/wp/v2/posts/' . $post->ID);
    $postRequest->set_param('context', 'view');
    $data = (new WP_REST_Posts_Controller('post'))->prepare_item_for_response($post, $postRequest)->get_data();

    $autosave = latest_autosave($post);
    if ($autosave !== null) {
        $GLOBALS['post'] = $post;
        setup_postdata($post);
        $data['title']['rendered'] = get_the_title($autosave);
        $data['content']['rendered'] = apply_filters('the_content', $autosave->post_content);
        $data['excerpt']['rendered'] = apply_filters('the_excerpt', $autosave->post_excerpt !== '' ? $autosave->post_excerpt : wp_trim_excerpt('', $autosave));
        wp_reset_postdata();
    }

    $now = gmdate('Y-m-d\TH:i:s');
    $data['date_gmt'] ??= $now;
    $data['modified_gmt'] ??= $now;
    $data['_embedded'] = [
        'wp:featuredmedia' => preview_featured_media($post),
        'wp:term' => [preview_terms($post, 'category'), preview_terms($post, 'post_tag')],
    ];

    $response = new WP_REST_Response($data);
    $response->header('Cache-Control', 'no-store, private');

    return $response;
}
