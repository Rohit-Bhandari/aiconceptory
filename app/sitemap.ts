import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { siteUrl } from '@/lib/shared';

export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/map', '/practice', '/about', ...source.getPages().filter((p) => p.data.status === 'published').map((p) => p.url)];
  return paths.map((p) => ({ url: new URL(p, siteUrl()).href }));
}
