import { llms, loader } from 'fumadocs-core/source';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema } from 'fumadocs-core/source/schema';
import { lessonFrontmatter } from './lesson-schema';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const docs = defineDocs({
  dir: 'content/learn',
  docs: {
    schema: lessonFrontmatter,
    // Collection-level mdxOptions replace the Fumadocs defaults, so re-apply the preset
    // (shiki, gfm, heading ids, TOC) and add math. rehype-katex goes first in the rehype chain.
    mdxOptions: applyMdxPreset({
      remarkPlugins: (v) => [remarkMath, ...v],
      rehypePlugins: (v) => [rehypeKatex, ...v],
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
});
