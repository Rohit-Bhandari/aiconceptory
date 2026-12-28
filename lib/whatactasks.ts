// Lesson 22.11: a simplified reading of the EU AI Act (Regulation 2024/1689 as amended by 2026/1744), checked 28 December 2026. Not legal advice.
export type System = 'chat' | 'adverts' | 'applicants' | 'smile' | 'popcorn';
export type Origin = 'bought' | 'built';
export type Level = 'forbidden' | 'high' | 'transparency' | 'minimal';
export type Role = 'provider' | 'deployer';
export type Answer = { level: Level; roles: Role[]; since: string; million: number | null; percent: number | null };

const SINCE: Record<Level, string> = { forbidden: '2 February 2025', high: '2 December 2027', transparency: '2 August 2026', minimal: '' };

/**
 * `twist` is the one extra question for each system:
 * chat, adverts, popcorn: later also used to rank applicants; applicants: only copies data into a table; smile: the staff have agreed.
 */
export function whatActAsks(system: System, origin: Origin, twist: boolean): Answer {
  let level: Level;
  if (system === 'smile') level = 'forbidden';
  else if (system === 'applicants') level = twist ? 'minimal' : 'high';
  else if (twist) level = 'high';
  else level = system === 'popcorn' ? 'minimal' : 'transparency';
  // Article 25(1)(c): whoever gives a system a new purpose that makes it high-risk counts as its provider
  const newPurpose = twist && system !== 'smile' && system !== 'applicants';
  const roles: Role[] = origin === 'built' || newPurpose ? ['provider', 'deployer'] : ['deployer'];
  const fine = level === 'forbidden' ? [35, 7] : level === 'minimal' ? [null, null] : [15, 3];
  return { level, roles, since: SINCE[level], million: fine[0], percent: fine[1] };
}
