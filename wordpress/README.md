# WordPress

The SENTIMENT frontend reads its content from a headless WordPress at `admin.project-sentiment.org`. The `sentiment-headless` plugin adapts a stock WordPress for that:

- uses the classic editor, limited to what the website renders: paragraphs, headings 2–4, bold, italic, lists, links and images, previewed in the website's typography
- adds an **Article** box below the editor with the description (the excerpt) and the authors (`meta.sentiment_authors` in the REST API)
- brands the backend: SENTIMENT colour scheme, login page with logo, dashboard with shortcuts and update status, "Articles" instead of "Posts", website favicon
- opens **Preview** in the real website: a signed link (valid for 24 hours, one article) to `/preview/<id>`, which loads the draft, including unsaved changes to published articles, from a protected endpoint
- redirects permalinks of published articles, pages and categories to the frontend (302) and every other public WordPress URL to the admin
- tells the frontend to refresh its cache (`POST /api/revalidate`) whenever published posts, pages, categories, tags or the site title/tagline change
- disables XML-RPC, comments, pingbacks, oEmbed, core sitemaps, post formats, the theme/plugin file editor, the Appearance menu and the public users endpoint
- on activation, switches plain permalinks to **Post name** (the REST API at `/wp-json` needs pretty permalinks) and raises the upload limit to 64 MB through `.htaccess` on Apache with mod_php

The interface is in English with German translations (`de_DE` and `de_DE_formal`) in `languages/`.

`assets/admin-colors.css` is compiled from WordPress core's admin colour scheme SCSS with the settings in `wordpress/admin-colors.scss`; rebuild it with `sass` against `wp-admin/css/colors/_admin.scss` of the target WordPress version.

## Install

1. Build the package: `pnpm wp:plugin` creates `wordpress/sentiment-headless.zip`.
2. In WordPress: **Plugins → Add New → Upload Plugin**, choose the zip and activate it. Upload a newer zip the same way and choose **Replace current with uploaded** to update.
3. **Settings → SENTIMENT Headless**:
   - **Frontend URL**: defaults to `https://project-sentiment.org`.
   - **Revalidation secret**: generate with `openssl rand -hex 32`. The frontend's `CMS_REVALIDATE_SECRET` must have the same value.
4. Click **Send test update** (German: **Test-Aktualisierung senden**). The status shows `OK` once the frontend accepts the secret.

Instead of the settings page, both values can come from `wp-config.php` constants or environment variables named `SENTIMENT_FRONTEND_URL` and `SENTIMENT_REVALIDATE_SECRET`; these take precedence and lock the fields.

The status section also shows the maximum upload size. If it still reads 2 MB, the server does not run mod_php; raise `upload_max_filesize` and `post_max_size` in the PHP configuration instead.

## Content model

| Frontend                                     | WordPress                                                        |
| -------------------------------------------- | ---------------------------------------------------------------- |
| Article                                      | Post: title, excerpt, content, featured image, **Authors** field |
| Category archive `/articles/category/<slug>` | Category ("Uncategorized" is hidden)                             |
| Tag archive `/articles/tag/<slug>`           | Tag                                                              |
| Home hero text and image                     | Page with the slug `home`: content and featured image            |
| Home page title and description              | Settings → General: Site Title and Tagline                       |

## Frontend configuration

```sh
CMS_API_URL=https://admin.project-sentiment.org
CMS_REVALIDATE_SECRET=<same value as in the plugin settings>
```

The GitHub Actions secret `CMS_API_URL` needs the same value, because the build fetches content. Use the public HTTPS URL rather than an internal Docker hostname: Next.js refuses to optimise images from private IP addresses.

The shared secret also signs preview links and authorises `GET /wp-json/sentiment/v1/preview/<id>`, so changing it in one place requires changing it in the other.

Content is cached for an hour and refreshed immediately on every change. Failed revalidation calls appear in the plugin's status and in the PHP error log as `[sentiment] Revalidation of … failed`.

## Switching from Strapi

Strapi stays online at `cms.project-sentiment.org` until the frontend runs against WordPress, so there is no downtime:

1. Install the plugin at `admin.project-sentiment.org` and enter the content.
2. Point `CMS_API_URL` (frontend and GitHub secret) to `https://admin.project-sentiment.org` and deploy the frontend.
3. Shut down the Strapi VM and remove the `cms.project-sentiment.org` DNS record.
