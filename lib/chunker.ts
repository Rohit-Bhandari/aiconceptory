export type Chunk = { text: string; heading: string };

export const words = (t: string) => t.split(/\s+/).filter(Boolean);

/** Cuts after every `size` words, and repeats the last `overlap` words. */
export function fixedChunks(text: string, size: number, overlap = 0): Chunk[] {
  const w = words(text);
  const out: Chunk[] = [];
  for (let i = 0; i < w.length; i += size - overlap) {
    out.push({ text: w.slice(i, i + size).join(' '), heading: '' });
    if (i + size >= w.length) break;
  }
  return out;
}

const sentences = (t: string) => t.split(/(?<=[.!?])\s+/).filter(Boolean);

/** Joins neighbouring sentences as long as they fit. A single sentence is never cut. */
function join(parts: string[], size: number, heading: string): Chunk[] {
  const out: string[][] = [];
  for (const p of parts) {
    const last = out.at(-1);
    if (last && words(last.join(' ')).length + words(p).length <= size) last.push(p);
    else out.push([p]);
  }
  return out.map((x) => ({ text: x.join(' '), heading }));
}

/** Respects sentences, but ignores headings: they are just text. */
export function sentenceChunks(text: string, size: number): Chunk[] {
  return join(text.split('\n').flatMap((l) => sentences(l.replace(/^#+ /, ''))), size, '');
}

/** Never joins two sections, and writes the heading in front of each chunk. The heading does not count towards the size. */
export function headingChunks(text: string, size: number): Chunk[] {
  const out: Chunk[] = [];
  let title = '';
  for (const block of text.split(/\n(?=#)/)) {
    const [first, ...rest] = block.split('\n');
    const name = first.replace(/^#+ /, '');
    if (first.startsWith('# ')) title = name;
    const heading = first.startsWith('# ') ? name : `${title} > ${name}`;
    out.push(...join(rest.flatMap(sentences), size, heading));
  }
  return out;
}

/** Is everything the reader needs inside one chunk? */
export const holds = (c: Chunk, needs: string[]) => needs.every((n) => `${c.heading} ${c.text}`.includes(n));
