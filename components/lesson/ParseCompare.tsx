'use client';

import { useState } from 'react';
import items from '@/lib/data/parse-compare.json';

function WebPage() {
  return (
    <div className="rounded border border-fd-border bg-white p-2 text-[11px] leading-4 text-neutral-800" aria-label="The web page">
      <p className="m-0 border-b border-neutral-300 pb-1 text-blue-700">Home · Courses · Shop: gift cards from 20 euros · Log in</p>
      <p className="m-0 my-1 bg-neutral-200 p-1">We use cookies. [Accept all] [Settings]</p>
      <div className="flex gap-2">
        <div className="grow">
          <p className="m-0 text-sm font-bold">Membership</p>
          <p className="m-0">A membership costs eighteen euros per month. Students and people over sixty-five pay twelve euros.</p>
          <p className="m-0 mt-1 font-bold">Leaving</p>
          <p className="m-0">You can leave at the end of each month. …</p>
        </div>
        <div className="w-24 shrink-0 bg-amber-100 p-1">
          <p className="m-0 font-bold">Popular now</p>
          <p className="m-0">Summer camp for children: 240 euros per week.</p>
        </div>
      </div>
      <p className="m-0 mt-1 border-t border-neutral-300 pt-1 text-neutral-600">Imprint. Privacy. Newsletter: get 5 euros off!</p>
    </div>
  );
}

export function ParseCompare() {
  const [which, setWhich] = useState(0);
  const [careful, setCareful] = useState(0);
  const item = items[which];
  const [answer, ok] = item.answers[careful] as [string, boolean];
  const button = 'rounded border border-fd-border px-2 py-0.5 text-left hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
  const pictures = [item.image, item.image2].filter(Boolean) as unknown as [string, number, number][];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Document</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Document">
        {items.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === which} onClick={() => setWhich(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-4 font-semibold">What you see</p>
      <div className="mt-1 space-y-1">
        {pictures.length === 0 && <WebPage />}
        {pictures.map(([src, width, height], i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} width={width} height={height} alt={`The page with the ${item.name}${i ? ', next page' : ''}`} className="h-auto w-full rounded border border-fd-border" />
        ))}
      </div>
      <p className="m-0 mt-4 font-semibold">What the program reads</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Method">
        {item.methods.map((x, i) => (
          <button key={x} type="button" aria-pressed={i === careful} onClick={() => setCareful(i)} className={button}>
            {x}
          </button>
        ))}
      </div>
      <div className="mt-2 max-h-60 overflow-auto rounded bg-fd-muted p-3 font-mono text-xs leading-5 whitespace-pre-wrap" tabIndex={0} aria-label="Text that was read">
        {item.text[careful] || '(nothing at all, and no error)'}
      </div>
      <div role="status" data-testid="parse-compare" className="mt-3">
        {item.order && <p className="m-0 tabular-nums">Words in the right order: {Math.round(item.order[careful] * 100)}%</p>}
        <p className="m-0 mt-1">{item.question}</p>
        <p className={`m-0 font-semibold ${ok ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
          {answer} {item.name === 'web page' || item.name === 'page break' ? '' : ok ? '(right)' : '(wrong)'}
        </p>
        {item.name === 'table' && <p className="m-0 mt-1">The cell is empty. {careful ? 'The table now shows this, but this small model names a day anyway. A lookup in the data gives “no day”.' : 'In the text, nobody can see whether Friday belongs to the courses or to the cleaning.'}</p>}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Real output of the tools. The answers were recorded from Qwen2.5-1.5B-Instruct, a small model.</p>
    </figure>
  );
}
