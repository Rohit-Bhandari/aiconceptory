export type Check = 'sum' | 'checksum' | 'known' | 'seen';
export interface Invoice { id: string; from: string; total: string; sure: number; story: string; wrong: boolean; loss: number; caught: Check[] }

// Eight invoices of one morning. `sure` is what the model says about itself, in percent.
export const INVOICES: Invoice[] = [
  { id: 'roof', from: 'Roofer Keller', total: '2,380.00', sure: 98.5, story: 'Everything correct.', wrong: false, loss: 0, caught: [] },
  { id: 'energy', from: 'Nordlicht Energy', total: '1,428.00', sure: 98, story: 'Two digits swapped. The paper says 1,248.00.', wrong: true, loss: 180, caught: ['sum'] },
  { id: 'bakery', from: 'Bakery Ohlsen', total: '212.40', sure: 97, story: 'One digit of the account number misread. The payment comes back.', wrong: true, loss: 0, caught: ['checksum', 'known'] },
  { id: 'cleaning', from: 'Petrov Cleaning', total: '18,600.00', sure: 99, story: 'Read perfectly. The account belongs to a thief.', wrong: true, loss: 18600, caught: ['known'] },
  { id: 'paper', from: 'Paper Lind', total: '2,310.00', sure: 96, story: 'Came as a PDF last week, now again as a photo.', wrong: true, loss: 2310, caught: ['seen'] },
  { id: 'kiosk', from: 'Kiosk Amira', total: '64.50', sure: 71, story: 'Terrible handwriting, read correctly.', wrong: false, loss: 0, caught: [] },
  { id: 'hotel', from: 'Hotel Maple, Boston', total: '940.00', sure: 98, story: '03/04 is 4 March there, not 3 April. Paid late, 40 euros fee.', wrong: true, loss: 40, caught: [] },
  { id: 'garden', from: 'Olsen Gardens', total: '760.00', sure: 97.5, story: 'Really has a new bank.', wrong: false, loss: 0, caught: ['known'] },
];

export function morning(on: Record<Check, boolean>, threshold: number) {
  const rows = INVOICES.map((v) => {
    const why = v.caught.filter((c) => on[c]);
    const unsure = v.sure < threshold;
    return { ...v, why, unsure, person: unsure || why.length > 0 };
  });
  return {
    rows,
    person: rows.filter((r) => r.person).length,
    needless: rows.filter((r) => r.person && !r.wrong).length,
    slips: rows.filter((r) => !r.person && r.wrong).length,
    gone: rows.reduce((s, r) => s + (r.person ? 0 : r.loss), 0),
  };
}
