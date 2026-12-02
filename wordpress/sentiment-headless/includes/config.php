<?php

declare(strict_types=1);

namespace Sentiment\Headless;

defined('ABSPATH') || exit;

const OPTION = 'sentiment_headless';
const DEFAULT_FRONTEND_URL = 'https://project-sentiment.org';

/**
 * Resolves a setting from a wp-config.php constant, an environment variable or
 * the settings page, in that order.
 *
 * @return array{value: string, source: 'constant'|'environment'|'settings'|'default'}
 */
function setting(string $name, string $default = ''): array
{
    $key = 'SENTIMENT_' . strtoupper($name);

    if (defined($key)) {
        return ['value' => (string) constant($key), 'source' => 'constant'];
    }

    $env = getenv($key);
    if (is_string($env) && $env !== '') {
        return ['value' => $env, 'source' => 'environment'];
    }

    $options = get_option(OPTION, []);
    $stored = is_array($options) ? (string) ($options[$name] ?? '') : '';
    if ($stored !== '') {
        return ['value' => $stored, 'source' => 'settings'];
    }

    return ['value' => $default, 'source' => 'default'];
}

function frontend_url(string $path = '/'): ?string
{
    $base = rtrim(setting('frontend_url', DEFAULT_FRONTEND_URL)['value'], '/');

    return $base === '' ? null : $base . $path;
}

function revalidate_secret(): string
{
    return setting('revalidate_secret')['value'];
}
