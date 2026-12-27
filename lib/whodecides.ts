// Lesson 18.6: who decides about an action in Claude Code (documented rules, December 2026, simplified to four actions).
export type Mode = 'manual' | 'acceptEdits' | 'auto' | 'dontAsk' | 'bypass';
export type Action = 'read' | 'edit' | 'test' | 'push';
export type Result = 'runs' | 'ask' | 'model' | 'refused';
export interface Rules {
  allowTest: boolean;
  denyPush: boolean;
  hookPrices: boolean;
}

export function decide(mode: Mode, action: Action, r: Rules): { result: Result; why: string } {
  if (action === 'push' && r.denyPush) return { result: 'refused', why: 'deny rule' };
  if (action === 'edit' && r.hookPrices) return { result: 'refused', why: 'hook' };
  if (mode === 'bypass') return { result: 'runs', why: 'mode' };
  if (action === 'test' && r.allowTest) return { result: 'runs', why: 'allow rule' };
  if (action === 'read') return { result: 'runs', why: 'mode' };
  if (action === 'edit' && (mode === 'acceptEdits' || mode === 'auto')) return { result: 'runs', why: 'mode' };
  if (mode === 'auto') return { result: 'model', why: 'mode' };
  return { result: mode === 'dontAsk' ? 'refused' : 'ask', why: 'mode' };
}
