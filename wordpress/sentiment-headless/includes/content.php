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

add_action('after_setup_theme', static function (): void {
    add_theme_support('post-thumbnails', ['post', 'page']);
    remove_theme_support('post-formats');
}, 20);

add_action('init', static function (): void {
    $postType = get_post_type_object('post');
    if ($postType === null) {
        return;
    }

    $overrides = [
        'name' => _x('Articles', 'post type general name', 'sentiment-headless'),
        'singular_name' => _x('Article', 'post type singular name', 'sentiment-headless'),
        'add_new' => __('Add New Article', 'sentiment-headless'),
        'add_new_item' => __('Add New Article', 'sentiment-headless'),
        'edit_item' => __('Edit Article', 'sentiment-headless'),
        'new_item' => __('New Article', 'sentiment-headless'),
        'view_item' => __('View Article', 'sentiment-headless'),
        'view_items' => __('View Articles', 'sentiment-headless'),
        'search_items' => __('Search Articles', 'sentiment-headless'),
        'not_found' => __('No articles found.', 'sentiment-headless'),
        'not_found_in_trash' => __('No articles found in Trash.', 'sentiment-headless'),
        'all_items' => __('All Articles', 'sentiment-headless'),
        'archives' => __('Article Archives', 'sentiment-headless'),
        'menu_name' => _x('Articles', 'admin menu', 'sentiment-headless'),
        'name_admin_bar' => _x('Article', 'add new from admin bar', 'sentiment-headless'),
        'item_published' => __('Article published.', 'sentiment-headless'),
        'item_updated' => __('Article updated.', 'sentiment-headless'),
        'item_scheduled' => __('Article scheduled.', 'sentiment-headless'),
        'item_reverted_to_draft' => __('Article reverted to draft.', 'sentiment-headless'),
    ];

    foreach ($overrides as $key => $value) {
        $postType->labels->{$key} = $value;
    }
    $postType->label = $overrides['name'];
}, 11);

add_filter('post_updated_messages', static function (array $messages): array {
    $post = get_post();
    if (!$post instanceof \WP_Post) {
        return $messages;
    }

    $view = $post->post_status === 'publish'
        ? sprintf(' <a href="%s" target="_blank" rel="noopener">%s</a>', esc_url(get_permalink($post)), esc_html__('View article', 'sentiment-headless'))
        : '';
    $scheduledFor = '<strong>' . esc_html(date_i18n(__('M j, Y @ H:i'), strtotime($post->post_date))) . '</strong>';

    $messages['post'][1] = esc_html__('Article updated.', 'sentiment-headless') . $view;
    $messages['post'][4] = esc_html__('Article updated.', 'sentiment-headless');
    $messages['post'][6] = esc_html__('Article published.', 'sentiment-headless') . $view;
    $messages['post'][7] = esc_html__('Article saved.', 'sentiment-headless');
    $messages['post'][8] = esc_html__('Article submitted.', 'sentiment-headless');
    /* translators: %s: date and time the article is scheduled for */
    $messages['post'][9] = sprintf(esc_html__('Article scheduled for: %s.', 'sentiment-headless'), $scheduledFor);
    $messages['post'][10] = esc_html__('Article draft updated.', 'sentiment-headless');

    return $messages;
});
