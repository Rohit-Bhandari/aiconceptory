// Lesson 14.6: what a thumbs dashboard shows, compared with the truth. All inputs are percentages.
export interface Clicks {
  wrong: number; // share of answers that are really wrong
  up: number; // of 100 people with a good answer, how many click thumbs up
  down: number; // of 100 people with a wrong answer, how many click thumbs down
}

export function dashboard({ wrong, up, down }: Clicks, answers = 10_000) {
  const ups = ((answers * (100 - wrong)) / 100) * (up / 100);
  const downs = ((answers * wrong) / 100) * (down / 100);
  const clicks = ups + downs;
  return { ups: Math.round(ups), downs: Math.round(downs), badShare: clicks ? (100 * downs) / clicks : null };
}
