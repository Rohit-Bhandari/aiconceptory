export type Op = { kind: 'hit' | 'sub' | 'del' | 'ins'; ref?: string; hyp?: string };
const SAME: Record<string, string> = { "don't": 'do not', "i'm": 'i am', "it's": 'it is', '13th': 'thirteenth', '30th': 'thirtieth', '2': 'two', '3': 'three', '10': 'ten', ok: 'okay', dr: 'doctor', "she's": 'she is' };

/** Lower case, no punctuation; with `fair`, different spellings of the same words are made equal as well. */
export function words(text: string, fair: boolean): string[] {
  const w = text.toLowerCase().replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').split(/\s+/).filter(Boolean);
  return fair ? w.flatMap((x) => (SAME[x] ?? x).split(' ')) : w;
}

/** The cheapest way of turning the transcript into what was said. Ties: hit or replacement, then missing, then added. */
export function align(ref: string[], hyp: string[]): Op[] {
  const d = ref.concat('').map((_, i) => hyp.concat('').map((_, j) => (i === 0 ? j : i)));
  for (let i = 1; i <= ref.length; i++)
    for (let j = 1; j <= hyp.length; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
  const out: Op[] = [];
  let i = ref.length, j = hyp.length;
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + (ref[i - 1] === hyp[j - 1] ? 0 : 1)) { i--; j--; out.push({ kind: ref[i] === hyp[j] ? 'hit' : 'sub', ref: ref[i], hyp: hyp[j] }); }
    else if (i && d[i][j] === d[i - 1][j] + 1) out.push({ kind: 'del', ref: ref[--i] });
    else out.push({ kind: 'ins', hyp: hyp[--j] });
  }
  return out.reverse();
}

export function score(ref: string, hyp: string, fair: boolean) {
  const r = words(ref, fair), ops = align(r, words(hyp, fair));
  const n = (k: Op['kind']) => ops.filter((o) => o.kind === k).length;
  return { ops, sub: n('sub'), del: n('del'), ins: n('ins'), n: r.length, wer: (n('sub') + n('del') + n('ins')) / r.length };
}

export const SAID = 'Please do not give her more than two tablets, she is allergic.';
export const HEARD: { text: string; harm: string; bad: boolean }[] = [
  { text: "Please don't give her more than 2 tablets, she's allergic.", harm: 'Nothing. Everybody understands it correctly.', bad: false },
  { text: 'Please do give her more than two tablets, she is allergic.', harm: 'The opposite of what was said. In a hospital, this is dangerous.', bad: true },
  { text: 'Please do not give her more than ten tablets, she is allergic.', harm: 'Five times the dose.', bad: true },
  { text: 'Please do not give her uh more than two two tablets she is she is allergic.', harm: 'Nothing. It only looks untidy.', bad: false },
  { text: 'Please do not give her more than two tablets, she is allergic. Thank you for watching!', harm: 'Nobody said the last sentence. This time, it is only strange.', bad: false },
];
