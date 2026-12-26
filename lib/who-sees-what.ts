export type Doc = { id: string; text: string; groups: string[]; similarity: number };
export type Way = 'none' | 'after' | 'before';
export type State = 'sent' | 'removed' | 'missed' | 'hidden';

/** All groups of a person, also through other groups. A circle does no harm. */
export function groupsOf(person: string, memberOf: Record<string, string[]>) {
  const found = new Set<string>();
  const queue = [person];
  while (queue.length) {
    for (const g of memberOf[queue.shift()!] ?? []) {
      if (!found.has(g)) {
        found.add(g);
        queue.push(g);
      }
    }
  }
  return found;
}

/**
 * What happens to each document, best first. sent: reaches the model; removed: was found and thrown away;
 * hidden: the search never considered it; missed: too far down in the list.
 */
export function run(docs: Doc[], groups: Set<string>, way: Way, top = 3) {
  const ranked = [...docs].sort((a, b) => b.similarity - a.similarity);
  let places = top;
  return ranked.map((doc) => {
    const allowed = doc.groups.some((g) => groups.has(g));
    let state: State = 'missed';
    if (way === 'before' && !allowed) state = 'hidden';
    else if (places > 0) {
      places--;
      state = way === 'after' && !allowed ? 'removed' : 'sent';
    }
    return { doc, allowed, state };
  });
}
