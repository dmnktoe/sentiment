<?php

declare(strict_types=1);

namespace Sentiment\Headless;

defined('ABSPATH') || exit;

const AUTHORS_META_KEY = 'sentiment_authors';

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

    wp_enqueue_script(
        'sentiment-authors-panel',
        plugins_url('assets/authors-panel.js', PLUGIN_FILE),
        ['wp-components', 'wp-data', 'wp-editor', 'wp-element', 'wp-plugins'],
        VERSION,
        true,
    );
});
