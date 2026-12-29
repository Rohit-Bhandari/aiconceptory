'use client';

import { useState } from 'react';
import { HEARD, SAID, score } from '@/lib/worderrors';

export function WordErrors() {
  const [text, setText] = useState(HEARD[0].text);
  const [fair, setFair] = useState(false);
  const r = score(SAID, text, fair);
  const preset = HEARD.find((h) => h.text === text);
  const wer = Math.round(100 * r.wer);
  const verdict = !preset
    ? [`${wer}% word errors.`, 'And would somebody do the wrong thing because of it? The number can’t tell you that.']
    : preset.bad
      ? [`Only ${wer}% word errors, and one of the two dangerous ones.`, preset.harm]
      : text === HEARD[0].text && !fair
        ? [`${wer}% word errors, and nothing is wrong.`, 'The number counts spellings. Tick the box below.']
        : [`${wer}% word errors.`, preset.harm];
  const style = { hit: '', sub: 'bg-amber-500/20', del: 'bg-red-500/20 line-through', ins: 'bg-sky-500/20' };
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0"><span className="text-fd-muted-foreground">The nurse said:</span> <strong>{SAID}</strong></p>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="font-medium">What the computer wrote</legend>
        {HEARD.map((h, i) => (
          <label key={h.text} className="mt-1.5 flex items-start gap-1.5"><input type="radio" name="we-h" className="mt-1" checked={text === h.text} onChange={() => setText(h.text)} /><span>{String.fromCharCode(65 + i)}: {h.text}</span></label>
        ))}
      </fieldset>
      <label className="mt-3 block font-medium" htmlFor="we-t">Or change it yourself</label>
      <textarea id="we-t" rows={2} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded border border-fd-border bg-fd-background p-2" />
      <label className="mt-2 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={fair} onChange={(e) => setFair(e.target.checked)} /><span>Treat “don’t” and “do not”, “2” and “two” as the same</span></label>
      <div className="mt-3 flex flex-wrap gap-1" aria-label="Comparison word by word">
        {r.ops.map((o, i) => (
          <span key={i} className={`rounded px-1 py-0.5 ${style[o.kind]}`}>{o.kind === 'sub' ? <><s>{o.ref}</s> {o.hyp}</> : (o.ref ?? `+${o.hyp}`)}</span>
        ))}
      </div>
      <dl className="m-0 mt-3 grid grid-cols-4 gap-2 text-center">
        {[['Replaced', r.sub], ['Missing', r.del], ['Added', r.ins], ['Error rate', `${wer}%`]].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-1.5"><dt className="text-xs text-fd-muted-foreground">{l}</dt><dd className="m-0 font-medium tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Error rate = (replaced + missing + added) ÷ {r.n} words that were said.</p>
    </figure>
  );
}
