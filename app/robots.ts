import type { MetadataRoute } from 'next';
import { siteUrl } from '../lib/site';

export default function robots(): MetadataRoute.Robots {
  const disallow = [
    '/api/',
    '/login',
    '/seller/signin',
    '/seller/dashboard',
    '/lister/connectors/dashboard',
    '/lister/connectors/signin',
    '/lister/connectors/signup',
    '/lister/create-listing',
    '/lister/setup',
    '/riri-ai',
    '/sellers/',
    '/j/',
    '/test-webhook',
  ];

  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: 'GPTBot', allow: '/' },
      { userAgent: 'OAI-SearchBot', allow: '/' },
      { userAgent: 'ClaudeBot', allow: '/' },
      { userAgent: 'anthropic-ai', allow: '/' },
      { userAgent: 'PerplexityBot', allow: '/' },
      { userAgent: 'Google-Extended', allow: '/' },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
