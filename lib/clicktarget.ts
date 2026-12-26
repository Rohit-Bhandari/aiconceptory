// Lesson 16.7: an agent has seen a page, thinks, and clicks. By coordinates or by the name of the element.
export type Way = 'picture' | 'names';
export type Situation = 'calm' | 'banner' | 'shrunk' | 'map';
export interface Box {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export const PAGE = { w: 300, h: 210 };
const PUSH = 48;
export const SEAT: Box = { name: 'Seat 14C', x: 250, y: 60, w: 30, h: 30 };

export function boxes(banner: boolean): Box[] {
  const y = banner ? PUSH : 0;
  return [
    ...(banner ? [{ name: 'Banner: accept all', x: 10, y: 6, w: 220, h: 36 }] : []),
    { name: 'Buy insurance', x: 20, y: 20 + y, w: 200, h: 36 },
    { name: 'Continue', x: 20, y: 68 + y, w: 200, h: 36 },
    { name: 'Delete booking', x: 20, y: 116 + y, w: 200, h: 36 },
  ];
}

export function click(way: Way, situation: Situation) {
  const wanted = situation === 'map' ? SEAT : boxes(false)[1];
  const now = [...boxes(situation === 'banner'), SEAT];
  if (way === 'names') {
    // The seat map is painted: there is no element with this name.
    const found = situation === 'map' ? undefined : now.find((b) => b.name === wanted.name);
    return { wanted: wanted.name, hit: found?.name ?? 'not found', at: found && { x: found.x + found.w / 2, y: found.y + found.h / 2 }, now };
  }
  // The agent saw the calm page. If the picture was shrunk to half and nobody converts back, its numbers are too small.
  const scale = situation === 'shrunk' ? 0.5 : 1;
  const at = { x: (wanted.x + wanted.w / 2) * scale, y: (wanted.y + wanted.h / 2) * scale };
  const hit = now.find((b) => at.x >= b.x && at.x < b.x + b.w && at.y >= b.y && at.y < b.y + b.h);
  return { wanted: wanted.name, hit: hit?.name ?? 'nothing', at, now };
}
