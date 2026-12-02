import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const BASE_URL = SITE_URL;

/**
 * Public product sitemap.
 * Academy/content hubs (/sanji, /library, /knowledge) are intentionally hidden from UI
 * and excluded from sitemap while data/routes remain in-repo.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastmod = new Date('2026-04-28');

  return [
    { url: BASE_URL, priority: 1.0, changeFrequency: 'weekly', lastModified: lastmod },
    { url: `${BASE_URL}/chart`, priority: 0.95, changeFrequency: 'weekly', lastModified: lastmod },
    { url: `${BASE_URL}/heming`, priority: 0.7, changeFrequency: 'weekly', lastModified: lastmod },
    { url: `${BASE_URL}/xiaoliuren`, priority: 0.8, changeFrequency: 'weekly', lastModified: lastmod },
    { url: `${BASE_URL}/tarot`, priority: 0.8, changeFrequency: 'weekly', lastModified: lastmod },
    { url: `${BASE_URL}/astro`, priority: 0.8, changeFrequency: 'weekly', lastModified: lastmod },
    { url: `${BASE_URL}/terms`, priority: 0.3, changeFrequency: 'monthly', lastModified: lastmod },
    { url: `${BASE_URL}/privacy`, priority: 0.3, changeFrequency: 'monthly', lastModified: lastmod },
  ];
}
