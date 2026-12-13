import { gitConfig } from '@/lib/shared';

export function OpenInColab({ notebook }: { notebook: string }) {
  const href = `https://colab.research.google.com/github/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/${notebook}`;
  return (
    <p className="my-4">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="not-prose inline-flex items-center rounded-md border border-fd-border bg-fd-card px-4 py-2 text-sm font-medium hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
      >
        Open in Colab
      </a>
    </p>
  );
}
