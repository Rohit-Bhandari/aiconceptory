// Lesson 21.1: is automation worth it? A year of errors that grow with age, plus the cost of each renewal.
export const AUTO = { perYear: 6000, perRun: 20 }; // build and look after the pipeline; computing time per run

/** Yearly cost if the model is renewed every `days`. Errors cost `drift` euros a day more for each day of age. */
export function yearly(days: number, perRun: number, drift: number) {
  const errors = ((days - 1) / 2) * drift * 365;
  const runs = (365 / days) * perRun;
  return { errors, runs, total: errors + runs };
}

export function best(perRun: number, drift: number) {
  let out = { days: 1, ...yearly(1, perRun, drift) };
  for (let d = 2; d <= 365; d++) {
    const y = yearly(d, perRun, drift);
    if (y.total < out.total) out = { days: d, ...y };
  }
  return out;
}

export function compare(manualRun: number, drift: number) {
  const hand = best(manualRun, drift);
  const auto = best(AUTO.perRun, drift);
  return { hand, auto: { ...auto, total: auto.total + AUTO.perYear } };
}
