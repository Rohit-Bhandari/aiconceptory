// Lesson 21.14: what does Docker have to build again after a change?
export type Change = 'code' | 'package' | 'model' | 'note';
export type Order = 'everything' | 'clever';
export type Layer = { line: string; seconds: number; again: boolean };

const RECIPES: Record<Order, { line: string; seconds: number; reads: Change[] }[]> = {
  everything: [
    { line: 'FROM python:3.13-slim', seconds: 0, reads: [] },
    { line: 'COPY . .', seconds: 1, reads: ['code', 'package', 'model', 'note'] },
    { line: 'RUN install the packages', seconds: 60, reads: [] },
  ],
  clever: [
    { line: 'FROM python:3.13-slim', seconds: 0, reads: [] },
    { line: 'COPY list of packages', seconds: 1, reads: ['package'] },
    { line: 'RUN install the packages', seconds: 60, reads: [] },
    { line: 'COPY code', seconds: 1, reads: ['code'] },
    { line: 'COPY model', seconds: 1, reads: ['model'] },
  ],
};

/** From the first line whose input has changed, everything is built again. */
export function build(order: Order, change: Change, ignoreNotes: boolean): Layer[] {
  let again = false;
  return RECIPES[order].map(({ line, seconds, reads }) => {
    again ||= reads.includes(change) && !(ignoreNotes && change === 'note');
    return { line, seconds, again };
  });
}
export const seconds = (layers: Layer[]) => layers.reduce((s, l) => s + (l.again ? l.seconds : 0), 0);
