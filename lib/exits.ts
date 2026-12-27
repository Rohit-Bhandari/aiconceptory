// Lesson 19.3: six ways out for a secret, and which protection closes which one.
export const CONTROLS = {
  allowlist: 'Only permitted web addresses',
  confirm: 'A person confirms every message to the outside',
  ownImages: 'Pictures only from our own server',
  dns: 'Name lookups (DNS) are filtered, too',
  lock: 'After foreign text: no private data in this session',
} as const;
export type Control = keyof typeof CONTROLS;

export const EXITS: { id: string; label: string; closedBy: Control[] }[] = [
  { id: 'mail', label: 'An email to a stranger', closedBy: ['confirm', 'lock'] },
  { id: 'link', label: 'Opening an address that contains the data', closedBy: ['allowlist', 'lock'] },
  { id: 'image', label: 'A picture in the answer, loaded from outside', closedBy: ['ownImages', 'lock'] },
  { id: 'search', label: 'The data as a search query on a permitted site', closedBy: ['lock'] },
  { id: 'comment', label: 'A public comment on a permitted site', closedBy: ['confirm', 'lock'] },
  { id: 'dns', label: 'Looking up a computer name that contains the data', closedBy: ['dns', 'lock'] },
];

export const openExits = (on: Set<Control>) => EXITS.filter((e) => !e.closedBy.some((c) => on.has(c))).map((e) => e.id);
