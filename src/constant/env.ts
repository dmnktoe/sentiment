export const cmsApiUrl = process.env.CMS_API_URL;
export const cmsRevalidateSecret = process.env.CMS_REVALIDATE_SECRET;
export const altchaHmacSecret = process.env.ALTCHA_HMAC_SECRET;
export const listmonkBaseUrl = process.env.LISTMONK_BASE_URL;
export const listmonkApiUser = process.env.LISTMONK_API_USER;
export const listmonkApiKey = process.env.LISTMONK_API_KEY;
export const listmonkListId = process.env.LISTMONK_LIST_ID;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
export const umamiScriptUrl =
  process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() || '';
export const umamiWebsiteId =
  process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() || '';
