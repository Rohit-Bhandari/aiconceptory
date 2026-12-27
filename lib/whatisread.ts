// Lesson 18.4: which instruction files two coding agents load, by the documented default rules (December 2026).
export type Tool = 'claude' | 'codex';
export type Start = 'top' | 'payments';
export interface Files {
  agents: boolean; // AGENTS.md at the top
  claude: boolean; // CLAUDE.md at the top
  imports: boolean; // … and it contains the line @AGENTS.md
  local: boolean; // CLAUDE.local.md at the top
  payAgents: boolean; // payments/AGENTS.md
  payClaude: boolean; // payments/CLAUDE.md
}

export function whatIsRead(tool: Tool, start: Start, f: Files): { start: string[]; later: string[] } {
  const inside = start === 'payments';
  if (tool === 'codex') {
    return { start: [...(f.agents ? ['AGENTS.md'] : []), ...(inside && f.payAgents ? ['payments/AGENTS.md'] : [])], later: [] };
  }
  const own = [
    ...(f.claude ? ['CLAUDE.md', ...(f.imports && f.agents ? ['AGENTS.md'] : [])] : []),
    ...(f.local ? ['CLAUDE.local.md'] : []),
  ];
  const payOwn = f.payClaude ? ['payments/CLAUDE.md'] : [];
  // One CLAUDE file on the way is enough, and no AGENTS.md is read by itself any more.
  const claudeWins = own.length > 0 || (inside && f.payClaude);
  const pay = f.payClaude ? payOwn : !claudeWins && f.payAgents ? ['payments/AGENTS.md'] : [];
  const top = claudeWins ? own : f.agents ? ['AGENTS.md'] : [];
  return inside ? { start: [...top, ...pay], later: [] } : { start: top, later: pay };
}
