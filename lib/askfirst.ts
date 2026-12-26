// Lesson 16.5: a step that sends an email and asks a person. Every resume runs the step again from its start.
export type Place = 'before' | 'after' | 'key';
export type Trouble = 'none' | 'twice' | 'crash' | 'no';

export interface Event {
  text: string;
  sent: boolean;
}

export function play(place: Place, trouble: Trouble): Event[] {
  const log: Event[] = [];
  let used = false; // the fixed number was already seen
  const send = () => {
    if (place === 'key' && used) log.push({ text: 'Email with the same number: ignored', sent: false });
    else log.push({ text: 'Email is sent', sent: true });
    used = true;
  };
  const run = (reason: string, answer: 'yes' | 'no' | null, crash = false) => {
    log.push({ text: reason, sent: false });
    if (place === 'before') send();
    if (answer === null) return log.push({ text: 'Question is asked. The agent stops', sent: false });
    if (answer === 'yes' && place !== 'before') send();
    if (crash) log.push({ text: 'The computer crashes', sent: false });
  };

  run('The step starts', null);
  if (trouble === 'none') run('Jonas says yes. The step starts again', 'yes');
  if (trouble === 'no') run('Jonas says no. The step starts again', 'no');
  if (trouble === 'twice') {
    run('Jonas says yes. The step starts again', 'yes');
    run('Jonas clicks a second time. The step starts again', 'yes');
  }
  if (trouble === 'crash') {
    run('Jonas says yes. The step starts again', 'yes', true);
    run('After the crash, the step starts again', 'yes');
  }
  return log;
}

export const emails = (log: Event[]) => log.filter((e) => e.sent).length;
