import type { MetadataRoute } from 'next';
import {
  getActivities,
  getPrograms,
  getPublishedNews,
} from '@/lib/data/public-queries';
import { getBaseSiteUrl } from '@/lib/utils/site-url';

export const dynamic = 'force-dynamic';

function parseValidDate(input?: string | null): Date | undefined {
  if (!input) return undefined;
  const parsed = new Date(input);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseSiteUrl();
  const [programs, newsResult, activities] = await Promise.all([
    getPrograms(),
    getPublishedNews(1, 50),
    getActivities(50),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/profil`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/program`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/berita`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/kegiatan`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/pendaftaran/informasi`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/daftar`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/daftar/cek-status`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/kontak`, changeFrequency: 'monthly', priority: 0.7 },
  ];

  const programRoutes: MetadataRoute.Sitemap = programs.map((program) => ({
    url: `${baseUrl}/program/${encodeURIComponent(program.slug)}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const newsRoutes: MetadataRoute.Sitemap = newsResult.items.map((item) => ({
    url: `${baseUrl}/berita/${encodeURIComponent(item.slug)}`,
    lastModified: parseValidDate(item.updated_at || item.tanggal_terbit),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const activityRoutes: MetadataRoute.Sitemap = activities.map((activity) => ({
    url: `${baseUrl}/kegiatan/${encodeURIComponent(activity.slug)}`,
    lastModified: parseValidDate(activity.tanggal),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...programRoutes, ...newsRoutes, ...activityRoutes];
}
