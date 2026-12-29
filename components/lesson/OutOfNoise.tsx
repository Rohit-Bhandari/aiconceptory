'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AMP, guess, make, N, nearest, type Prompt } from '@/lib/outofnoise';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const PROMPTS: Prompt[] = ['house', 'face', 'tree'];
const STEPS = [1, 2, 4, 10, 30];
const GUIDE: [number, string][] = [[0, '0: ignore it'], [1, '1: normal'], [3, '3: push'], [8, '8: push hard']];
const LOW = [38, 50, 56], HIGH = [250, 214, 140];

function Picture({ px, scale, label }: { px: number[]; scale: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext?.('2d');
    if (!ctx) return;
    const img = ctx.createImageData(N, N);
    px.forEach((v, i) => {
      const s = Math.min(1, Math.max(0, (v / scale + 1) / 2));
      for (let c = 0; c < 3; c++) img.data[i * 4 + c] = LOW[c] + s * (HIGH[c] - LOW[c]);
      img.data[i * 4 + 3] = 255;
    });
    ctx.putImageData(img, 0, 0);
  }, [px, scale]);
  return <canvas ref={ref} width={N} height={N} role="img" aria-label={label} className="aspect-square w-full rounded" style={{ imageRendering: 'pixelated' }} />;
}

export function OutOfNoise() {
  const [prompt, setPrompt] = useState<Prompt>('house');
  const [guidance, setGuidance] = useState(1);
  const [steps, setSteps] = useState(1);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [suspect, setSuspect] = useState(false);
  const pictures = useMemo(() => SEEDS.map((s) => make(s, prompt, guidance, steps, at)), [prompt, guidance, steps, at]);
  const shown = useMemo(() => (suspect ? SEEDS.map((s) => guess(s, prompt, guidance, steps, at)) : pictures), [suspect, pictures, prompt, guidance, steps, at]);
  const done = at === steps;
  const near = pictures.map(nearest);
  const kinds = new Set(near.map((n) => n.i)).size;
  const right = near.filter((n) => n.kind === prompt).length;
  const dist = near.reduce((s, n) => s + n.dist, 0) / near.length;

  useEffect(() => {
    if (!playing) return;
    if (at >= steps) { setPlaying(false); return; }
    const id = setTimeout(() => setAt((a) => a + 1), Math.min(700, 2400 / steps));
    return () => clearTimeout(id);
  }, [playing, at, steps]);
  const change = (f: () => void) => { f(); setPlaying(false); setAt(0); };

  const verdict = at === 0
    ? suspect
      ? ['The same suspicion, eight times.', 'Under pure noise, anything could be hidden. So the model suspects the average of everything.']
      : ['Pure noise, eight times.', 'Press “Play”.']
    : !done
      ? [`After step ${at} of ${steps}.`, suspect ? 'The model’s suspicion becomes sharper with every step: first the rough shape, then the details.' : 'Still a lot of noise. Tick the box to see what the model suspects underneath.']
      : guidance === 0
        ? [`${right} of 8 show a ${prompt}.`, 'Nobody told the model what you want, so you get whatever the noise happened to resemble.']
        : dist > 1
          ? ['Far too much of everything.', 'One big step, pushed hard: the colours leave the range that any picture has.']
          : steps === 1
            ? ['Eight different noises, and the same blurry picture.', `In one step, the model can only give the average of all the ${prompt}s it knows.`]
            : dist > 0.1
              ? ['Nearly.', `Different pictures are emerging, but ${steps} steps are not quite enough to decide on one.`]
              : guidance === 8
                ? [`All show a ${prompt}, but only ${kinds} different ones.`, 'Pushing hard makes the result safer and more monotonous.']
                : [`Sharp, right, and ${kinds} different ${prompt}s.`, 'And yet each one is a copy of a training picture. This model is perfect, and therefore invents nothing.'];

  const radio = <T extends string | number>(name: string, legend: string, options: [T, string][], value: T, set: (v: T) => void) => (
    <fieldset className="m-0 mt-3 border-0 p-0">
      <legend className="font-medium">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {options.map(([v, label]) => (
          <label key={v} className="flex items-center gap-1.5">
            <input type="radio" name={name} checked={value === v} onChange={() => change(() => set(v))} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">A tiny image generator. It knows <strong>36 pictures</strong>: 12 faces, 12 houses and 12 trees. Everything is calculated here, in your browser.</p>
      {radio('oon-p', 'What do you ask for?', PROMPTS.map((p) => [p, `“a ${p}”`]), prompt, setPrompt)}
      {radio('oon-s', 'In how many steps?', STEPS.map((s) => [s, String(s)]), steps, setSteps)}
      {radio('oon-g', 'How strongly does your wish count? (guidance)', GUIDE, guidance, setGuidance)}
      <div className="mt-3 grid grid-cols-4 gap-2">
        {shown.map((px, i) => (
          <Picture key={SEEDS[i]} px={px} scale={suspect ? AMP : AMP + (1 - AMP) * (1 - at / steps)} label={suspect ? `What the model suspects under noise number ${i + 1}, after step ${at}` : at === 0 ? `Noise number ${i + 1}` : `Picture from noise number ${i + 1}, after step ${at}`} />
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className="rounded border border-fd-border bg-fd-background px-3 py-1 font-medium" onClick={() => { if (done) setAt(0); setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button>
        <input type="range" min={0} max={steps} value={at} aria-label="Step" onChange={(e) => { setPlaying(false); setAt(Number(e.target.value)); }} className="min-w-0 flex-1" />
        <span className="w-14 text-right tabular-nums">{at} / {steps}</span>
      </div>
      <label className="mt-2 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={suspect} onChange={(e) => setSuspect(e.target.checked)} />
        <span>Show what the model suspects underneath</span>
      </label>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Pictures of 16 × 16 pixels. Instead of a trained network, the best possible denoiser for these pictures is calculated exactly.</p>
    </figure>
  );
}
