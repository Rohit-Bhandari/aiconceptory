import defaultMdxComponents from 'fumadocs-ui/mdx';
import { VideoEmbed } from '@/components/lesson/VideoEmbed';
import { InterviewQA } from '@/components/lesson/InterviewQA';
import { Mermaid } from '@/components/lesson/Mermaid';
import { OpenInColab } from '@/components/lesson/OpenInColab';
import { BroadcastExplorer } from '@/components/lesson/BroadcastExplorer';
import { JoinExplorer } from '@/components/lesson/JoinExplorer';
import { GradientStepper } from '@/components/lesson/GradientStepper';
import { WindowExplorer } from '@/components/lesson/WindowExplorer';
import { VectorExplorer } from '@/components/lesson/VectorExplorer';
import { MatrixExplorer } from '@/components/lesson/MatrixExplorer';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    VideoEmbed,
    InterviewQA,
    Mermaid,
    OpenInColab,
    BroadcastExplorer,
    JoinExplorer,
    GradientStepper,
    WindowExplorer,
    VectorExplorer,
    MatrixExplorer,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
