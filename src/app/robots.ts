import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/',
        '/api/',
        '/checkout/callback',
        '/checkout/pending',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

