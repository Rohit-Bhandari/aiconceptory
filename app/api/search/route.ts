import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';

// Prebuilt at build time so search needs no server at runtime.
export const revalidate = false;
export const { staticGET: GET } = createFromSource(source);
