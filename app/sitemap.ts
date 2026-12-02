import type { MetadataRoute } from 'next';
import { publicSiteRoutes, siteUrl } from '../lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicSiteRoutes.map((route) => {
    const isHome = route === '/';
    const isPolicy = route.includes('policy') || route === '/terms';

    return {
      url: `${siteUrl}${isHome ? '' : route}`,
      lastModified: '2026-11-21',
      changeFrequency: isHome ? 'weekly' : isPolicy ? 'monthly' : 'weekly',
      priority: isHome ? 1 : isPolicy ? 0.5 : 0.8,
    };
  });
}
