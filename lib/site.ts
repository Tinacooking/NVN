/**
 * 。 .env.local  NEXT_PUBLIC_SITE_URL（ .env.example）；
 * ， fork  sitemap、canonical 。
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

/** ，（） */
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, '');
