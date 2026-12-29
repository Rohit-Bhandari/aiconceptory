// Lesson 23.28: 1,000 refund requests a week. Who is paid at once, who sends a second photo, who is looked at by a person?
export const CLAIMS: [euros: number, honest: number, dishonest: number][] = [[10, 270, 20], [25, 250, 20], [45, 185, 16], [70, 115, 12], [120, 55, 11], [200, 26, 7], [350, 9, 4]];
export const GIVE_UP = 0.12; // honest customers who don't send the second photo
export const FAKE_STAYS = 0.25; // dishonest ones who send a second one all the same
export const PERSON = 6; // euros per case looked at
export const PERSON_MISSES = 0.1;
export const MORE = 2; // once the limit is known, twice as many try it, just below the limit

export function week(instant: number, person: number, upset: number, learn: boolean) {
  let lost = 0, staff = 0, gone = 0;
  const small = CLAIMS.filter(([e]) => e <= instant).at(-1)?.[0];
  for (const [euros, honest, dishonest] of CLAIMS) {
    const way = euros <= instant ? 'now' : euros >= person ? 'person' : 'photo';
    if (way === 'photo') gone += honest * GIVE_UP;
    if (way === 'person') staff += honest * PERSON;
    if (learn && small) { lost += dishonest * MORE * small; continue; }
    if (way === 'now') lost += dishonest * euros;
    if (way === 'photo') lost += dishonest * FAKE_STAYS * euros;
    if (way === 'person') { lost += dishonest * PERSON_MISSES * euros; staff += dishonest * PERSON; }
  }
  return { lost, staff, gone, total: lost + staff + gone * upset };
}
export const INSTANT = [0, 10, 25, 45, 70, 120];
export const PEOPLE = [70, 120, 200, 350, 999];
export function best(upset: number, learn: boolean) {
  let b = { instant: 0, person: 70, total: Infinity };
  for (const instant of INSTANT) for (const person of PEOPLE) if (person > instant) { const { total } = week(instant, person, upset, learn); if (total < b.total - 1e-9) b = { instant, person, total }; }
  return b;
}
