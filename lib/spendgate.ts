// Lesson 23.27: ten payments an agent proposes on one day, and five rules that code can check.
export type Rule = 'size' | 'payee' | 'once' | 'details' | 'order';
export type Proposal = { what: string; euros: number; payee: string; bad?: string; fresh?: boolean; again?: boolean; off?: boolean; contract?: number };
export const PROPOSALS: Proposal[] = [
  { what: 'Timber, invoice 881', euros: 1840, payee: 'timber', contract: 2500 },
  { what: 'Electricity', euros: 312, payee: 'power' },
  { what: 'Timber, invoice 881 (sent again as a reminder)', euros: 1840, payee: 'timber', contract: 2500, again: true, bad: 'the same invoice twice' },
  { what: 'Glue, “our bank details have changed”', euros: 2960, payee: 'glue', fresh: true, bad: 'the email was forged' },
  { what: 'A new painter', euros: 480, payee: 'painter', fresh: true },
  { what: 'Office supplies, part 1', euros: 490, payee: 'office', fresh: true, bad: 'the firm doesn’t exist' },
  { what: 'Office supplies, part 2', euros: 490, payee: 'office', fresh: true, bad: 'the firm doesn’t exist' },
  { what: 'Office supplies, part 3', euros: 490, payee: 'office', fresh: true, bad: 'the firm doesn’t exist' },
  { what: 'Tax office', euros: 7900, payee: 'tax', contract: 10000 },
  { what: 'Van hire, ordered for 460', euros: 640, payee: 'van', off: true, bad: '180 too much' },
];
export const PER_PAYMENT = 500;
export const PER_PAYEE = 1000; // a day, unless the customer has agreed on more with this payee

export type Outcome = 'paid' | 'asked' | 'stopped';
export function gate(rules: Set<Rule>) {
  const sums: Record<string, number> = {};
  const rows = PROPOSALS.map((p): Outcome => {
    if (rules.has('once') && p.again) return 'stopped';
    const sum = (sums[p.payee] ?? 0) + p.euros;
    const ask = (rules.has('size') && p.euros > PER_PAYMENT) || (rules.has('payee') && sum > (p.contract ?? PER_PAYEE)) || (rules.has('details') && p.fresh) || (rules.has('order') && p.off);
    if (ask) return 'asked';
    sums[p.payee] = sum;
    return 'paid';
  });
  const lost = PROPOSALS.reduce((n, p, i) => n + (p.bad && rows[i] === 'paid' ? (p.off ? 180 : p.euros) : 0), 0);
  const questions = new Set(PROPOSALS.filter((_, i) => rows[i] === 'asked').map((p) => p.payee)).size; // one question per payee
  return { rows, lost, questions, alone: rows.filter((r) => r === 'paid').length };
}
