'use client';

import { useState } from 'react';
import { accuracy, CAN, can, judge, SAME, same, WORSE, worse, type Name } from '@/lib/breakthemodel';

const KINDS = [
  { id: 'can', label: 'Can it do "not"?', run: can, show: CAN.map((c) => `"${c.text}" → ${c.label}`) },
  { id: 'same', label: 'Does it stay the same?', run: same, show: SAME.map((s) => `"${s.a}" = "${s.b}"`) },
  { id: 'worse', label: 'Does a complaint make it worse?', run: worse, show: WORSE.map((s) => `"${s.a}" > "${s.b}"`) },
] as const;
const MODELS: Name[] = ['A', 'B'];

export function BreakTheModel() {
  const [open, setOpen] = useState<string[]>([]);
  const [text, setText] = useState("The staff weren't rude");
  const toggle = (id: string) => setOpen(open.includes(id) ? open.filter((x) => x !== id) : [...open, id]);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Two models are up for release</p>
      <p data-testid="accuracy" className="m-0 mt-1 text-xs">
        Ordinary test: model A {Math.round(accuracy('A') * 100)}% right, model B {Math.round(accuracy('B') * 100)}%.
      </p>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="text-xs">Which tests of behaviour do you run?</legend>
        <div className="mt-1 space-y-1 text-xs">
          {KINDS.map((k) => (
            <label key={k.id} className="flex items-center gap-2">
              <input type="checkbox" checked={open.includes(k.id)} onChange={() => toggle(k.id)} />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>
      {KINDS.filter((k) => open.includes(k.id)).map((k) => {
        const result = { A: k.run('A'), B: k.run('B') };
        return (
          <table key={k.id} data-testid={`kind-${k.id}`} className="mt-3 w-full text-xs">
            <thead>
              <tr className="text-left text-fd-muted-foreground">
                <th className="py-1 pr-2 font-normal">{k.label}</th>
                {MODELS.map((m) => (
                  <th key={m} className="w-12 py-1 text-right font-normal">
                    {m}: {result[m].filter(Boolean).length}/4
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {k.show.map((s, i) => (
                <tr key={s} className="border-t border-fd-border">
                  <td className="py-1 pr-2">{s}</td>
                  {MODELS.map((m) => (
                    <td key={m} className={`py-1 text-right font-medium ${result[m][i] ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {result[m][i] ? '✓' : '✗'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
      <label className="mt-4 block text-xs">
        Your own sentence:
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={120} className="mt-1 block w-full rounded border border-fd-border bg-fd-background px-2 py-1.5 text-sm" />
      </label>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-2 rounded border border-fd-border p-2">
        Model A says: <strong>{judge('A', text)}</strong>. Model B says: <strong>{judge('B', text)}</strong>.
      </p>
    </figure>
  );
}
