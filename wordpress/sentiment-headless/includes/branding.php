<?php

declare(strict_types=1);

namespace Sentiment\Headless;

use WP_Admin_Bar;

defined('ABSPATH') || exit;

const COLOR_SCHEME = 'sentiment';

add_action('admin_init', static function (): void {
    remove_action('admin_color_scheme_picker', 'admin_color_scheme_picker');

    wp_admin_css_color(
        COLOR_SCHEME,
        'SENTIMENT',
        plugins_url('assets/admin-colors.css', PLUGIN_FILE),
        ['#121212', '#1f35a5', '#ff5c24', '#ffffff'],
        ['base' => '#f3f1f1', 'focus' => '#ffffff', 'current' => '#ffffff'],
    );
});

add_filter('get_user_option_admin_color', static fn (): string => COLOR_SCHEME);

add_filter('get_site_icon_url', static function (string $url): string {
    return $url !== '' ? $url : (frontend_url('/favicon.ico') ?? '');
});

add_action('login_enqueue_scripts', static function (): void {
    wp_enqueue_style('sentiment-login', plugins_url('assets/login.css', PLUGIN_FILE), [], VERSION);
});

add_filter('login_headerurl', static fn (): string => frontend_url('/') ?? home_url('/'));
add_filter('login_headertext', static fn (): string => 'SENTIMENT');

add_action('admin_menu', static function (): void {
    remove_menu_page('themes.php');
});

add_action('admin_bar_menu', static function (WP_Admin_Bar $bar): void {
    $bar->remove_node('wp-logo');
    $bar->remove_node('customize');

    $website = frontend_url('/');
    if ($website === null) {
        return;
    }
    foreach (['site-name', 'view-site'] as $id) {
        if ($bar->get_node($id) !== null) {
            $bar->add_node(['id' => $id, 'href' => $website, 'meta' => ['target' => '_blank']]);
        }
    }
}, 100);

add_filter('admin_footer_text', static function (): string {
    return sprintf(
        '<a href="%s" target="_blank" rel="noopener">SENTIMENT</a> – %s',
        esc_url(frontend_url('/') ?? home_url('/')),
        esc_html__('Safe self-disclosure in intimate communication with dialogue systems', 'sentiment-headless'),
    );
});

add_action('wp_dashboard_setup', static function (): void {
    remove_action('welcome_panel', 'wp_welcome_panel');
    remove_meta_box('dashboard_primary', 'dashboard', 'side');
    remove_meta_box('dashboard_quick_press', 'dashboard', 'side');

    wp_add_dashboard_widget('sentiment_dashboard', 'SENTIMENT', __NAMESPACE__ . '\\render_dashboard_widget');

    global $wp_meta_boxes;
    $normal = $wp_meta_boxes['dashboard']['normal']['core'] ?? [];
    $widget = ['sentiment_dashboard' => $normal['sentiment_dashboard']];
    $wp_meta_boxes['dashboard']['normal']['core'] = $widget + $normal;
});

function render_dashboard_widget(): void
{
    $links = [
        [admin_url('post-new.php'), __('Write an article', 'sentiment-headless'), 'button button-primary'],
        [admin_url('edit.php'), __('All articles', 'sentiment-headless'), 'button'],
    ];

    $home = get_page_by_path(HOME_PAGE_SLUG);
    if ($home !== null) {
        $links[] = [get_edit_post_link($home->ID, 'raw'), __('Edit home page', 'sentiment-headless'), 'button'];
    }

    $website = frontend_url('/');
    if ($website !== null) {
        $links[] = [$website, __('View website', 'sentiment-headless'), 'button'];
    }

    echo '<p>' . esc_html__('Content you publish here appears on the SENTIMENT website within seconds.', 'sentiment-headless') . '</p>';
    echo '<p class="sentiment-dashboard-actions" style="display:flex;flex-wrap:wrap;gap:8px">';
    foreach ($links as [$url, $label, $class]) {
        $external = $url === $website ? ' target="_blank" rel="noopener"' : '';
        printf('<a href="%s" class="%s"%s>%s</a>', esc_url((string) $url), esc_attr($class), $external, esc_html($label));
    }
    echo '</p>';

    $last = get_option(LAST_REVALIDATION_OPTION);
    if (revalidate_secret() === '') {
        $status = __('Website updates are not configured yet.', 'sentiment-headless');
    } elseif (!is_array($last)) {
        $status = __('No website update has been sent yet.', 'sentiment-headless');
    } elseif ($last['ok']) {
        $status = sprintf(
            /* translators: %s: human-readable time difference, e.g. "5 minutes" */
            __('Last website update %s ago: OK', 'sentiment-headless'),
            human_time_diff((int) $last['time']),
        );
    } else {
        $status = sprintf(
            /* translators: 1: human-readable time difference, 2: error message */
            __('Last website update %1$s ago failed: %2$s', 'sentiment-headless'),
            human_time_diff((int) $last['time']),
            (string) $last['message'],
        );
    }

    printf(
        '<p>%s <a href="%s">%s</a></p>',
        esc_html($status),
        esc_url(admin_url('options-general.php?page=sentiment-headless')),
        esc_html__('Settings', 'sentiment-headless'),
    );
}
