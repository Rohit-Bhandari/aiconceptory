export type Files = Record<string, string[]>;
export type Change = 'edit' | 'delete' | 'rename' | 'add';
export type Way = 'new' | 'prints' | 'rebuild';
export type Label = 'right' | 'old' | 'deleted' | 'double';

/** Each file with its pieces. */
export const MONDAY: Files = {
  'prices.md': ['Day ticket: 7.50', 'Single ticket: 2.60', 'Children under 6 travel free'],
  'dogs.md': ['Dogs need a child ticket', 'Guide dogs travel free'],
  'jobs.md': ['We are looking for drivers', 'Apply until 30 November'],
  'lost.md': ['Lost property office: 9 to 5'],
};

export function friday(changes: Set<Change>): Files {
  const files: Files = { ...MONDAY };
  if (changes.has('edit')) files['prices.md'] = ['Day ticket: 8.20', ...MONDAY['prices.md'].slice(1)];
  if (changes.has('delete')) delete files['jobs.md'];
  if (changes.has('rename')) {
    files['animals.md'] = files['dogs.md'];
    delete files['dogs.md'];
  }
  if (changes.has('add')) files['night.md'] = ['Night buses run every hour'];
  return files;
}

const print = (pieces: string[]) => pieces.join('\n');

/** Updates Monday's index with Friday's files. Counts how many vectors were made. */
export function update(source: Files, way: Way) {
  const index: Files = { ...MONDAY };
  let vectors = 0;
  if (way === 'rebuild') {
    return { index: { ...source }, vectors: Object.values(source).flat().length };
  }
  const gone = Object.keys(index).filter((n) => !(n in source));
  if (way === 'prints') {
    for (const name of gone) delete index[name];
  }
  for (const [name, pieces] of Object.entries(source)) {
    if (name in index && (way === 'new' || print(index[name]) === print(pieces))) continue;
    const moved = way === 'prints' && !(name in MONDAY) && gone.some((n) => print(MONDAY[n]) === print(pieces));
    index[name] = pieces;
    if (!moved) vectors += pieces.length;
  }
  return { index, vectors };
}

/** Compares every piece in the index with the truth. */
export function judge(index: Files, source: Files) {
  const names = [...Object.keys(source), ...Object.keys(index).filter((n) => !(n in source))].filter((n) => n in index);
  const everywhere = new Set(Object.values(source).flat());
  return names.flatMap((name) =>
    index[name].map((text) => {
      let label: Label = 'right';
      if (!(name in source)) label = everywhere.has(text) ? 'double' : 'deleted';
      else if (!source[name].includes(text)) label = 'old';
      return { name, text, label };
    }),
  );
}
