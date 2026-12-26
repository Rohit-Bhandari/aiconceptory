// Lesson 16.3: one agent reads everything itself, or one helper per source. Sizes in units of 100 tokens.
// Text that is read again in a later step comes from the cache and costs a tenth.
export const WINDOW = 2000;
const RESERVE = 200; // room for the answer
const RULES = 50;
const SOURCE = 100;
const ORDER = 5;

/** Each entry is the new text in one step. The price is in units of 10 tokens at full price. */
function run(steps: number[]) {
  let context = 0;
  let price = 0;
  for (const fresh of steps) {
    price += fresh * 10 + context;
    context += fresh;
  }
  return { context, price };
}

export function compare(sources: number, background: number, report: number) {
  const alone = run([RULES + background, ...Array<number>(sources).fill(SOURCE)]);
  const helper = run([RULES + background + ORDER, SOURCE]);
  const main = run([RULES, sources * (ORDER + report)]);
  const side = (context: number, price: number, rounds: number) => ({ context, price, rounds, fits: context <= WINDOW - RESERVE });
  return {
    alone: side(alone.context, alone.price, sources + 1),
    helpers: side(main.context, sources * helper.price + main.price, 4), // order, two rounds of the helpers, answer
  };
}
