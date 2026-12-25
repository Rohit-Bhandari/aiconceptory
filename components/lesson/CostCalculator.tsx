'use client';

import { useState } from 'react';
import { EXAMPLE, ownServers, providerPrice } from '@/lib/serving-cost';

const TASKS = [
  { name: 'short chat', read: 300, written: 200 },
  { name: 'answer from documents', read: 8000, written: 300 },
  { name: 'agent with 20 steps', read: 300_000, written: 4000 },
];
const CACHED = [0, 0.75, 0.9];
const PER_DAY = [1000, 10_000, 100_000, 1_000_000];
const [READ, WRITTEN] = ['#2563eb', '#ea580c'];

const money = (x: number) => (x >= 100 ? `$${Math.round(x).toLocaleString('en-US')}` : x >= 1 ? `$${x.toFixed(2)}` : `${(100 * x).toFixed(x < 0.01 ? 2 : 1)} cents`);

export function CostCalculator() {
  const [task, setTask] = useState(1);
  const [cached, setCached] = useState(0);
  const [perDay, setPerDay] = useState(10_000);
  const { name, read, written } = TASKS[task];
  const w = { read, written, cached, perDay };
  const one = providerPrice(w);
  const month = one.total * perDay * 30;
  const own = ownServers(w);
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Task">
        <span className="mr-1">Task:</span>
        {TASKS.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === task} onClick={() => setTask(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="From the cache">
        <span className="mr-1">Read from the cache:</span>
        {CACHED.map((x) => (
          <button key={x} type="button" aria-pressed={x === cached} onClick={() => setCached(x)} className={button}>
            {Math.round(100 * x)}%
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Requests per day">
        <span className="mr-1">Requests per day:</span>
        {PER_DAY.map((x) => (
          <button key={x} type="button" aria-pressed={x === perDay} onClick={() => setPerDay(x)} className={button}>
            {x.toLocaleString('en-US')}
          </button>
        ))}
      </div>
      <div role="status" data-testid="cost-calculator" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          One {name}: {money(one.total)}
        </p>
        <p className="m-0 mt-1">
          {read.toLocaleString('en-US')} tokens read, {written.toLocaleString('en-US')} written.
        </p>
        <div className="mt-2 flex h-6 overflow-hidden rounded" role="img" aria-label={`${Math.round((100 * one.read) / one.total)}% of the price for reading`}>
          <div style={{ width: `${(100 * one.read) / one.total}%`, background: READ }} />
          <div style={{ width: `${(100 * one.written) / one.total}%`, background: WRITTEN }} />
        </div>
        <p className="m-0 mt-1 flex flex-wrap gap-x-4">
          <span>
            <span className="mr-1.5 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: READ }} />
            reading {money(one.read)}
          </span>
          <span>
            <span className="mr-1.5 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: WRITTEN }} />
            writing {money(one.written)}
          </span>
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded border border-fd-border p-3">
            <p className="m-0">Provider, per month</p>
            <p className="m-0 text-lg font-semibold">{money(month)}</p>
            <p className="m-0 text-fd-muted-foreground">Nothing when nobody asks.</p>
          </div>
          <div className="rounded border border-fd-border p-3">
            <p className="m-0">Own servers, per month</p>
            <p className="m-0 text-lg font-semibold">{money(own.perMonth)}</p>
            <p className="m-0 text-fd-muted-foreground">
              {own.gpus} GPUs, busy {own.busy < 0.01 ? 'less than 1' : Math.round(100 * own.busy)}% of the time. Without staff.
            </p>
          </div>
        </div>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Example prices: ${EXAMPLE.priceRead} per million tokens read, ${EXAMPLE.priceWritten} per million written, a tenth from the cache, ${EXAMPLE.gpuPerHour} per GPU and hour. One GPU reads {EXAMPLE.readSpeed.toLocaleString('en-US')} and writes{' '}
        {EXAMPLE.writeSpeed.toLocaleString('en-US')} tokens per second. Planned for peaks of three times the average. The model of a provider may be better than the one you can run yourself.
      </p>
    </figure>
  );
}
