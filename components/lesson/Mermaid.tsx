'use client';

import { useEffect, useId, useState } from 'react';
import { useTheme } from 'next-themes';

export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, '');
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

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
                primaryBorderColor: '#756e62', lineColor: '#756e62', textColor: '#24211c',
              },
        });
        const out = await mermaid.render(`mermaid-${id}`, chart);
        if (!cancelled) {
          setSvg(out.svg);
          setFailed(false);
        }
      } catch {
        if (!cancelled) {
          setSvg(null);
          setFailed(true);
        }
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
  if (failed) {
    // Rendering failed, so keep the diagram source readable.
    return (
      <pre className="my-6 max-w-full overflow-x-auto rounded-lg border border-fd-border bg-fd-muted p-4 text-sm">
        {chart}
      </pre>
    );
  }
  // While loading, reserve space so the page does not jump when the SVG arrives.
  return (
    <div
      role="img"
      aria-label="Diagram, loading"
      aria-busy="true"
      className="not-prose my-6 min-h-40 max-w-full rounded-lg border border-fd-border bg-fd-muted"
    />
  );
}
