import type { MetadataRoute } from 'next';
import { supabase } from '../lib/supabase';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${siteUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  try {
    const { data, error } = await supabase.from('dramas').select('slug');
    if (error || !data) return staticRoutes;

    const dramaRoutes: MetadataRoute.Sitemap = data.map((d) => ({
      url: `${siteUrl}/drama/${d.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    return [...staticRoutes, ...dramaRoutes];
  } catch {
    return staticRoutes;
  }
}
