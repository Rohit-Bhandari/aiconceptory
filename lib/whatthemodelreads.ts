// Lesson 18.2: what reaches the model when a tool fails. Measured with version 2.4 of the Python library.
export type Style = 'tool_error' | 'crash' | 'returned' | 'protocol';
export type Case = 'unknown' | 'days' | 'fine';
export interface Seen {
  isError: boolean | null; // null: the request itself failed, there is no result
  text: string;
  log: '' | 'INFO' | 'ERROR';
}

const PREFIX = 'Error executing tool lend_game';
const DAYS = `${PREFIX}: 1 validation error for lend_gameArguments
days
  Input should be less than or equal to 28 [type=less_than_equal]
    For further information visit https://errors.pydantic.dev/2.14/v/less_than_equal`;

export function seen(style: Style, what: Case): Seen {
  if (what === 'fine') return { isError: false, text: "'Moon Post' is lent.", log: '' };
  if (what === 'days') return { isError: true, text: DAYS, log: 'INFO' }; // the types catch it, before the function runs
  switch (style) {
    case 'tool_error':
      return { isError: true, text: `${PREFIX}: There is no game 'g99'. Use find_games to get a valid id.`, log: 'INFO' };
    case 'crash':
      return { isError: true, text: PREFIX, log: 'ERROR' };
    case 'returned':
      return { isError: false, text: 'Error: no such game', log: '' };
    case 'protocol':
      return { isError: null, text: 'No such game', log: '' };
  }
}
