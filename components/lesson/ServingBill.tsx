'use client';

import { useState } from 'react';
import { best, dollars, problem, WAYS, type Job, type Way } from '@/lib/servingbill';

const JOBS: { label: string; job: Job; why: string }[] = [
  { label: 'A tool for colleagues: 300 questions a day, the answer at once', job: { perDay: 300, seconds: 1, megabytes: 1, wait: 'now' }, why: 'The server that is always on would be idle for more than 99% of the time, and you would pay for it.' },
  { label: 'The shop: 2 million questions a day, the answer at once', job: { perDay: 2_000_000, seconds: 0.1, megabytes: 1, wait: 'now' }, why: 'With so much to do, a server of your own is cheaper than paying for every second.' },
  { label: 'At night: 2 million forecasts, needed by the morning', job: { perDay: 2_000_000, seconds: 0.1, megabytes: 1, wait: 'morning' }, why: 'The same work as in the shop. But nobody is waiting, so the servers run flat out and are then switched off.' },
  { label: 'Photos: 200 a day with 30 MB each, one minute of work, the answer within minutes', job: { perDay: 200, seconds: 60, megabytes: 30, wait: 'minutes' }, why: 'The photos are too large for the first two. A queue takes them, and without photos no server is running.' },
];
const NAMES: Record<Way, string> = { realtime: 'Real-time: always on', serverless: 'Serverless: per second', batch: 'Batch: once, then off', async: 'Asynchronous: with a queue' };

export function ServingBill() {
  const [pick, setPick] = useState(0);
  const { job, why } = JOBS[pick];
  const winner = best(job);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What does the model have to do?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {JOBS.map((j, i) => (
            <label key={j.label} className="flex items-start gap-2">
              <input type="radio" name="serving" className="mt-0.5" checked={pick === i} onChange={() => setPick(i)} />
              {j.label}
            </label>
          ))}
        </div>
      </fieldset>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Way of serving</th>
            <th className="py-1 text-right font-normal">Dollars a month</th>
          </tr>
        </thead>
        <tbody>
          {WAYS.map((w) => {
            const no = problem(w, job);
            const d = dollars(w, job);
            return (
              <tr key={w} className="border-t border-fd-border">
                <td className="py-1 pr-2">{NAMES[w]}</td>
                <td className={`py-1 text-right tabular-nums ${no ? 'text-red-700 dark:text-red-400' : w === winner ? 'font-medium text-green-700 dark:text-green-400' : ''}`}>
                  {no ? `no: ${no}` : d < 10 ? d.toFixed(2) : Math.round(d).toLocaleString('en-GB')}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{NAMES[winner].split(':')[0]}.</strong> {why}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        SageMaker AI, US East, December 2026: 0.23 dollars an hour for a small server (ml.m5.xlarge) with four requests at a time, 0.00008 dollars a second for serverless with 4 GB. Without data
        transfer, storage and start-up times.
      </p>
    </figure>
  );
}
