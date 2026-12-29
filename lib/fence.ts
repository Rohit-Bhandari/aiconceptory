// Lesson 23.12: twelve posts, three predictions each. You choose what counts how much.
export const POSTS = [
  { name: 'Leaf blowers at 7 am again!!', kind: 'quarrel', comment: 0.3, useful: 0.05, hide: 0.12 },
  { name: 'Who does not pick up after their dog?', kind: 'quarrel', comment: 0.26, useful: 0.08, hide: 0.1 },
  { name: 'Parked across two spaces. Photo!', kind: 'quarrel', comment: 0.24, useful: 0.04, hide: 0.09 },
  { name: 'Cat missing since yesterday', kind: 'help', comment: 0.1, useful: 0.38, hide: 0.01 },
  { name: 'Mill Road closed from tomorrow', kind: 'news', comment: 0.04, useful: 0.45, hide: 0.01 },
  { name: 'Can anybody lend me a drill?', kind: 'help', comment: 0.06, useful: 0.3, hide: 0.02 },
  { name: 'Street party on Saturday', kind: 'event', comment: 0.12, useful: 0.28, hide: 0.01 },
  { name: 'Sofa for sale, like new', kind: 'sale', comment: 0.03, useful: 0.1, hide: 0.05 },
  { name: 'Bicycle for sale', kind: 'sale', comment: 0.04, useful: 0.12, hide: 0.05 },
  { name: 'Shopping for a neighbour who is ill?', kind: 'help', comment: 0.08, useful: 0.34, hide: 0.01 },
  { name: 'Doctor in Lime Street is closing', kind: 'news', comment: 0.15, useful: 0.4, hide: 0.02 },
  { name: 'Sunset over the allotments', kind: 'photo', comment: 0.16, useful: 0.15, hide: 0.02 },
] as const;
export const EYES = [1, 0.8, 0.6, 0.45, 0.35]; // how many look at place 1 to 5

export function feed(comment: number, useful: number, hide: number, mix: boolean) {
  const score = POSTS.map((p) => Math.round(1000 * (comment * p.comment + useful * p.useful - hide * p.hide))); // whole numbers, so that ties are real ties
  const order = POSTS.map((_, i) => i).sort((a, b) => score[b] - score[a] || a - b);
  const page: number[] = [];
  for (const i of order) {
    if (page.length === EYES.length) break;
    if (mix && page.some((j) => POSTS[j].kind === POSTS[i].kind)) continue;
    page.push(i);
  }
  const per100 = (key: 'comment' | 'useful' | 'hide') => page.reduce((a, i, place) => a + 100 * EYES[place] * POSTS[i][key], 0);
  return { page, comments: per100('comment'), useful: per100('useful'), hides: per100('hide') };
}
