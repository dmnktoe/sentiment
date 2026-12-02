<?php

declare(strict_types=1);

namespace Sentiment\Headless;

use WP_Post;

defined('ABSPATH') || exit;

const ARTICLE_NONCE = 'sentiment_article';
const DESCRIPTION_LIMIT = 160;

add_filter('use_block_editor_for_post_type', '__return_false', 100);
add_filter('use_widgets_block_editor', '__return_false');

add_filter('tiny_mce_before_init', static function (array $settings): array {
    $settings['block_formats'] = implode(';', [
        __('Paragraph', 'sentiment-headless') . '=p',
        __('Heading 2', 'sentiment-headless') . '=h2',
        __('Heading 3', 'sentiment-headless') . '=h3',
        __('Heading 4', 'sentiment-headless') . '=h4',
    ]);
    $settings['toolbar1'] = 'formatselect,bold,italic,bullist,numlist,link,unlink,removeformat,undo,redo,wp_help';
    $settings['toolbar2'] = '';
    $settings['paste_remove_styles'] = true;
    $settings['paste_remove_styles_if_webkit'] = true;
    $settings['paste_webkit_styles'] = 'none';
    $settings['paste_word_valid_elements'] = 'p,h2,h3,h4,strong,b,em,i,ul,ol,li,a[href]';

    return $settings;
});

add_filter('mce_css', static function (string $css): string {
    $editorCss = plugins_url('assets/editor-content.css', PLUGIN_FILE) . '?ver=' . VERSION;

    return $css === '' ? $editorCss : $css . ',' . $editorCss;
});

add_filter('quicktags_settings', static function (array $settings): array {
    $settings['buttons'] = 'strong,em,link,ul,ol,li,close';

    return $settings;
});

add_action('add_meta_boxes_post', static function (): void {
    remove_meta_box('postexcerpt', 'post', 'normal');
    add_meta_box('sentiment-article', __('Article', 'sentiment-headless'), __NAMESPACE__ . '\\render_article_box', 'post', 'normal', 'high');
});

function render_article_box(WP_Post $post): void
{
    wp_nonce_field(ARTICLE_NONCE, ARTICLE_NONCE . '_nonce');
    $length = mb_strlen($post->post_excerpt);
    ?>
    <p>
        <label for="excerpt"><strong><?php esc_html_e('Description', 'sentiment-headless'); ?></strong></label>
    </p>
    <textarea id="excerpt" name="excerpt" rows="3" class="widefat" data-sentiment-count="sentiment-description-count"><?php echo esc_textarea($post->post_excerpt); ?></textarea>
    <p class="description">
        <?php
        printf(
            /* translators: 1: current number of characters, 2: recommended maximum */
            esc_html__('Shown on article cards, in search results and link previews. %1$s of %2$s recommended characters.', 'sentiment-headless'),
            '<span id="sentiment-description-count">' . (int) $length . '</span>',
            (int) DESCRIPTION_LIMIT,
        );
        ?>
    </p>
    <p>
        <label for="sentiment-authors"><strong><?php esc_html_e('Authors', 'sentiment-headless'); ?></strong></label>
    </p>
    <input type="text" id="sentiment-authors" name="<?php echo esc_attr(AUTHORS_META_KEY); ?>" class="widefat" value="<?php echo esc_attr((string) get_post_meta($post->ID, AUTHORS_META_KEY, true)); ?>">
    <p class="description"><?php esc_html_e('Comma-separated, e.g. "Dr. Jessica Szczuka, Lisa Mühl".', 'sentiment-headless'); ?></p>
    <?php
}

add_action('save_post_post', static function (int $postId): void {
    $nonce = isset($_POST[ARTICLE_NONCE . '_nonce']) ? sanitize_text_field(wp_unslash($_POST[ARTICLE_NONCE . '_nonce'])) : '';
    if (
        !wp_verify_nonce($nonce, ARTICLE_NONCE)
        || wp_is_post_autosave($postId)
        || wp_is_post_revision($postId)
        || !current_user_can('edit_post', $postId)
    ) {
        return;
    }

    $authors = isset($_POST[AUTHORS_META_KEY]) ? sanitize_text_field(wp_unslash($_POST[AUTHORS_META_KEY])) : '';
    update_post_meta($postId, AUTHORS_META_KEY, $authors);
});

add_action('admin_enqueue_scripts', static function (string $hook): void {
    if (!in_array($hook, ['post.php', 'post-new.php'], true)) {
        return;
    }

    wp_enqueue_style('sentiment-edit', plugins_url('assets/edit.css', PLUGIN_FILE), [], VERSION);
    wp_enqueue_script('sentiment-edit', plugins_url('assets/edit.js', PLUGIN_FILE), [], VERSION, true);
});

add_filter('manage_post_posts_columns', static function (array $columns): array {
    $result = [];
    foreach ($columns as $key => $label) {
        if ($key === 'author') {
            $result['sentiment_authors'] = __('Authors', 'sentiment-headless');
            continue;
        }
        $result[$key] = $label;
    }

    return $result;
});

add_action('manage_post_posts_custom_column', static function (string $column, int $postId): void {
    if ($column === 'sentiment_authors') {
        $authors = (string) get_post_meta($postId, 'sentiment_authors', true);
        echo $authors === '' ? '—' : esc_html($authors);
    }
}, 10, 2);
