// Lesson 18.5: which of four programs find the common rules and the skills (official pages, December 2026).
export type Place = 'agents' | 'claude' | 'both';
export const PROGRAMS = ['Claude Code', 'Codex', 'GitHub Copilot', 'Gemini CLI'] as const;
export type Program = (typeof PROGRAMS)[number];

/** rules "both": AGENTS.md, and a CLAUDE.md with the line @AGENTS.md. setting: Gemini CLI is told to read AGENTS.md. */
export function finds(program: Program, rules: Place, skills: Place, setting: boolean): { rules: boolean; skills: boolean } {
  const shared = rules !== 'claude';
  const agentsFolder = skills !== 'claude';
  const claudeFolder = skills !== 'agents';
  switch (program) {
    case 'Claude Code':
      return { rules: true, skills: claudeFolder };
    case 'Codex':
      return { rules: shared, skills: agentsFolder };
    case 'GitHub Copilot':
      return { rules: true, skills: true };
    case 'Gemini CLI':
      return { rules: shared && setting, skills: agentsFolder };
  }
}
