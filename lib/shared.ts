import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'AIConceptory';
export const docsRoute = '/learn';
export const docsImageRoute = '/og/learn';

// GitHub location of the repo
export const gitConfig = {
  user: 'Rohit-Bhandari',
  repo: 'aiconceptory',
  branch: 'main',
};

export const author = {
  name: 'Rohit Bhandari',
  role: 'ML engineer: LLM systems, GraphRAG and evaluation',
  portfolio: 'https://rohit-bhandari.github.io/Online-Portfolio/',
  github: 'https://github.com/Rohit-Bhandari',
  linkedin: 'https://www.linkedin.com/in/bhandari-rohit/',
};

// The site's public address, used for share previews. NEXT_PUBLIC_SITE_URL wins (set it for a
// custom domain); on Vercel the production domain is provided automatically at build time.
export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL;
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:3000';
}

const getImageUrl =createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
