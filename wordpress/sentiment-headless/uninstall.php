<?php

declare(strict_types=1);

defined('WP_UNINSTALL_PLUGIN') || exit;

delete_option('sentiment_headless');
delete_option('sentiment_headless_last_revalidation');
