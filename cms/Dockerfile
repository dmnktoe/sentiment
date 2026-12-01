FROM wordpress:7.1-php8.4-apache

COPY php.ini /usr/local/etc/php/conf.d/sentiment.ini
COPY mu-plugins/ /usr/src/sentiment/mu-plugins/

ENV WORDPRESS_CONFIG_EXTRA="define('WPMU_PLUGIN_DIR', '/usr/src/sentiment/mu-plugins'); define('DISALLOW_FILE_EDIT', true);"

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS -o /dev/null http://127.0.0.1/wp-json/ || exit 1
