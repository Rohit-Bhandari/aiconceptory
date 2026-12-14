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

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
