'use client';

import { useEffect, useId, useState } from 'react';
import { useTheme } from 'next-themes';

export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, '');
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        const dark = resolvedTheme === 'dark';
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: 'inherit',
          themeVariables: dark
            ? {
                background: '#1b1916', primaryColor: '#24211d', primaryTextColor: '#ece6da',
                primaryBorderColor: '#8e877b', lineColor: '#8e877b', textColor: '#ece6da',
              }
            : {
                background: '#f7f4ee', primaryColor: '#efebe2', primaryTextColor: '#24211c',
                primaryBorderColor: '#8b8478', lineColor: '#8b8478', textColor: '#24211c',
              },
        });
        const out = await mermaid.render(`mermaid-${id}`, chart);
        if (!cancelled) setSvg(out.svg);
      } catch {
        if (!cancelled) setSvg(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (svg) {
    return (
      <div
        role="img"
        aria-label="Diagram"
        className="not-prose my-6 max-w-full overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }
  return (
    <pre className="my-6 max-w-full overflow-x-auto rounded-lg border border-fd-border bg-fd-muted p-4 text-sm">
      {chart}
    </pre>
  );
}
