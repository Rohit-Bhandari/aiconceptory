import defaultMdxComponents from 'fumadocs-ui/mdx';
import { VideoEmbed } from '@/components/lesson/VideoEmbed';
import { InterviewQA } from '@/components/lesson/InterviewQA';
import { Mermaid } from '@/components/lesson/Mermaid';
import { OpenInColab } from '@/components/lesson/OpenInColab';
import { BroadcastExplorer } from '@/components/lesson/BroadcastExplorer';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    VideoEmbed,
    InterviewQA,
    Mermaid,
    OpenInColab,
    BroadcastExplorer,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
