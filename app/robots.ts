import type { MetadataRoute } from 'next';
import { getBaseSiteUrl } from '@/lib/utils/site-url';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/login', '/api/', '/styleguide'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
