<?php

declare(strict_types=1);

namespace Sentiment\Headless;

defined('ABSPATH') || exit;

const SETTINGS_PAGE = 'sentiment-headless';
const TEST_ACTION = 'sentiment_headless_test';
const MIN_SECRET_LENGTH = 32;

function settings_url(array $args = []): string
{
    return add_query_arg(['page' => SETTINGS_PAGE] + $args, admin_url('options-general.php'));
}

add_action('admin_menu', static function (): void {
    add_options_page(
        'SENTIMENT Headless',
        'SENTIMENT Headless',
        'manage_options',
        SETTINGS_PAGE,
        __NAMESPACE__ . '\\render_settings_page',
    );
});

add_filter('plugin_action_links_' . plugin_basename(PLUGIN_FILE), static function (array $links): array {
    $settings = sprintf('<a href="%s">%s</a>', esc_url(settings_url()), esc_html__('Settings', 'sentiment-headless'));

    return ['settings' => $settings] + $links;
});

add_action('admin_init', static function (): void {
    register_setting(SETTINGS_PAGE, OPTION, [
        'type' => 'array',
        'default' => [],
        'sanitize_callback' => __NAMESPACE__ . '\\sanitize_settings',
    ]);

    add_settings_section('frontend', 'Frontend', '__return_null', SETTINGS_PAGE);
    add_settings_field('frontend_url', 'Frontend URL', __NAMESPACE__ . '\\render_frontend_url_field', SETTINGS_PAGE, 'frontend', [
        'label_for' => 'sentiment-frontend-url',
    ]);
    add_settings_field('revalidate_secret', 'Revalidation secret', __NAMESPACE__ . '\\render_secret_field', SETTINGS_PAGE, 'frontend', [
        'label_for' => 'sentiment-revalidate-secret',
    ]);
});

function sanitize_settings(mixed $input): array
{
    $settings = get_option(OPTION, []);
    $settings = is_array($settings) ? $settings : [];
    $input = is_array($input) ? $input : [];

    $url = trim((string) ($input['frontend_url'] ?? ''));
    $sanitizedUrl = $url === '' ? '' : esc_url_raw($url, ['http', 'https']);
    if ($url !== '' && $sanitizedUrl === '') {
        add_settings_error(OPTION, 'frontend_url', 'The frontend URL must start with http:// or https://.');
    } else {
        $settings['frontend_url'] = untrailingslashit($sanitizedUrl);
    }

    $secret = trim((string) ($input['revalidate_secret'] ?? ''));
    if ($secret !== '' && strlen($secret) < MIN_SECRET_LENGTH) {
        add_settings_error(OPTION, 'revalidate_secret', sprintf('The revalidation secret must be at least %d characters long.', MIN_SECRET_LENGTH));
    } elseif ($secret !== '') {
        $settings['revalidate_secret'] = $secret;
    }

    return $settings;
}

function render_override_notice(string $name, string $source): void
{
    $label = $source === 'constant' ? 'wp-config.php constant' : 'environment variable';
    printf(
        '<p class="description">Set by the %s <code>%s</code>.</p>',
        esc_html($label),
        esc_html('SENTIMENT_' . strtoupper($name)),
    );
}

function render_frontend_url_field(): void
{
    $setting = setting('frontend_url', DEFAULT_FRONTEND_URL);
    $overridden = in_array($setting['source'], ['constant', 'environment'], true);

    printf(
        '<input type="url" id="sentiment-frontend-url" name="%s[frontend_url]" value="%s" placeholder="%s" class="regular-text"%s>',
        esc_attr(OPTION),
        esc_attr($setting['source'] === 'default' ? '' : $setting['value']),
        esc_attr(DEFAULT_FRONTEND_URL),
        $overridden ? ' disabled' : '',
    );

    if ($overridden) {
        render_override_notice('frontend_url', $setting['source']);
        return;
    }
    echo '<p class="description">Public WordPress URLs redirect here and revalidation requests are sent here.</p>';
}

function render_secret_field(): void
{
    $setting = setting('revalidate_secret');
    $overridden = in_array($setting['source'], ['constant', 'environment'], true);

    printf(
        '<input type="password" id="sentiment-revalidate-secret" name="%s[revalidate_secret]" value="" placeholder="%s" class="regular-text" autocomplete="new-password"%s>',
        esc_attr(OPTION),
        esc_attr($setting['value'] === '' ? '' : '•••••••• (saved)'),
        $overridden ? ' disabled' : '',
    );

    if ($overridden) {
        render_override_notice('revalidate_secret', $setting['source']);
        return;
    }
    echo '<p class="description">Must match <code>CMS_REVALIDATE_SECRET</code> in the frontend. Generate one with <code>openssl rand -hex 32</code>. Leave empty to keep the saved secret.</p>';
}

function render_status_row(string $label, string $value): void
{
    printf('<tr><th scope="row">%s</th><td>%s</td></tr>', esc_html($label), $value);
}

function render_settings_page(): void
{
    if (!current_user_can('manage_options')) {
        return;
    }

    $last = get_option(LAST_REVALIDATION_OPTION);
    $lastText = is_array($last)
        ? sprintf(
            '%s – %s (%s)',
            esc_html(wp_date(get_option('date_format') . ' ' . get_option('time_format'), (int) $last['time'])),
            $last['ok'] ? '<span style="color:#008a20">OK</span>' : '<span style="color:#d63638">' . esc_html((string) $last['message']) . '</span>',
            esc_html(implode(', ', (array) $last['scopes'])),
        )
        : 'Never';

    $test = isset($_GET['sentiment-test']) ? sanitize_key(wp_unslash($_GET['sentiment-test'])) : '';
    ?>
    <div class="wrap">
        <h1>SENTIMENT Headless</h1>
        <?php if ($test === 'ok') : ?>
            <div class="notice notice-success is-dismissible"><p>The frontend accepted the test revalidation.</p></div>
        <?php elseif ($test === 'failed') : ?>
            <div class="notice notice-error is-dismissible"><p>The test revalidation failed. See the status below.</p></div>
        <?php endif; ?>

        <form action="options.php" method="post">
            <?php
            settings_fields(SETTINGS_PAGE);
            do_settings_sections(SETTINGS_PAGE);
            submit_button();
            ?>
        </form>

        <h2>Status</h2>
        <table class="form-table" role="presentation">
            <?php
            render_status_row('Last revalidation', $lastText);
            render_status_row('Maximum upload size', esc_html(size_format(wp_max_upload_size())));
            render_status_row('Permalinks', get_option('permalink_structure') === ''
                ? '<span style="color:#d63638">Plain: the REST API at /wp-json is unavailable.</span> <a href="' . esc_url(admin_url('options-permalink.php')) . '">Change</a>'
                : esc_html((string) get_option('permalink_structure')));
            ?>
        </table>

        <form action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post">
            <input type="hidden" name="action" value="<?php echo esc_attr(TEST_ACTION); ?>">
            <?php
            wp_nonce_field(TEST_ACTION);
            submit_button('Send test revalidation', 'secondary', 'submit', false);
            ?>
        </form>
    </div>
    <?php
}

add_action('admin_post_' . TEST_ACTION, static function (): void {
    if (!current_user_can('manage_options')) {
        wp_die(esc_html__('Sorry, you are not allowed to do that.', 'sentiment-headless'), 403);
    }
    check_admin_referer(TEST_ACTION);

    $result = send_revalidation(['settings']);
    wp_safe_redirect(settings_url(['sentiment-test' => $result['ok'] ? 'ok' : 'failed']));
    exit;
});

add_action('admin_notices', static function (): void {
    $screen = get_current_screen();
    if (
        revalidate_secret() !== ''
        || !current_user_can('manage_options')
        || $screen === null
        || !in_array($screen->id, ['dashboard', 'plugins'], true)
    ) {
        return;
    }

    printf(
        '<div class="notice notice-warning"><p>SENTIMENT Headless: set the revalidation secret so the website updates when content changes. <a href="%s">Open settings</a></p></div>',
        esc_url(settings_url()),
    );
});
