export type Place = { id: string; name: string; still: string };

/** Everything that was made of one patient's documents, and what it still tells if nobody cleans it. */
export const PLACES: Place[] = [
  { id: 'document', name: 'Original document', still: 'The letter itself is still there.' },
  { id: 'pieces', name: 'Pieces, vectors, keyword index', still: 'The search still finds her treatment notes.' },
  { id: 'cache', name: 'Stored answers', still: '“Who is allergic to penicillin?” is still answered with her name, from the cache.' },
  { id: 'chats', name: 'Chat histories', still: 'A dentist’s chat from May still quotes her diagnosis.' },
  { id: 'logs', name: 'Logs', still: 'The log contains the complete prompt with her notes.' },
  { id: 'tests', name: 'Test questions', still: 'Somebody copied her case into the test set.' },
  { id: 'table', name: 'Table of placeholders', still: 'The table still says: PATIENT_17 = Maria Lund.' },
  { id: 'provider', name: 'Provider of the model', still: 'The provider still stores last week’s requests.' },
  { id: 'list', name: 'List of deleted numbers', still: 'Nobody remembers that she was deleted.' },
];

export function trace(done: Set<string>) {
  const left = PLACES.filter((p) => p.id !== 'list' && !done.has(p.id));
  const returns: string[] = [];
  if (done.has('pieces') && !done.has('document') && !done.has('list')) returns.push('Tonight, the import reads the document again and makes new pieces.');
  if (!done.has('list')) returns.push('If a backup is restored, everything about her comes back.');
  return { left, returns };
}
