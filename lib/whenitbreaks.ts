// Lesson 17.4: the same small agent in seven versions, measured against a test server that plays the model (December 2026).
export type Trouble = 'normal' | 'loop' | 'invented' | 'broken';
export type Outcome = 'answers' | 'stops' | 'goes on' | 'crashes';
export interface Row {
  name: string;
  requests: number;
  outcome: Outcome;
  note: string;
}
export const TROUBLES: { id: Trouble; name: string; what: string }[] = [
  { id: 'normal', name: 'Nothing', what: 'The model calls the tool once, and then answers.' },
  { id: 'loop', name: 'Endless loop', what: 'The model calls the same tool again and again. The test server gives up after 400 requests.' },
  { id: 'invented', name: 'Invented tool', what: 'The model calls a tool that does not exist: closing_time.' },
  { id: 'broken', name: 'Broken tool', what: 'The tool raises an error: the server of the pool does not answer.' },
];
const r = (name: string, requests: number, outcome: Outcome, note: string): Row => ({ name, requests, outcome, note });
export const RESULTS: Record<Trouble, Row[]> = {
  normal: ['Plain loop', 'LangChain', 'LangGraph', 'OpenAI Agents SDK', 'PydanticAI', 'Google ADK', 'CrewAI'].map((n) => r(n, 2, 'answers', '')),
  loop: [
    r('Plain loop', 5, 'stops', 'Our own limit: 5.'),
    r('LangChain', 400, 'goes on', 'Limit of the graph: 9,999 steps.'),
    r('LangGraph', 400, 'goes on', 'Limit of the graph: about 10,000 steps.'),
    r('OpenAI Agents SDK', 10, 'stops', 'Limit: 10 turns, then an error.'),
    r('PydanticAI', 50, 'stops', 'Limit: 50 requests, then an error.'),
    r('Google ADK', 400, 'goes on', 'Limit: 500 calls.'),
    r('CrewAI', 6, 'stops', 'Notices the repetition, and asks for an answer. Limit: 25.'),
  ],
  invented: [
    r('Plain loop', 1, 'crashes', 'Our loop has no case for it.'),
    r('LangChain', 2, 'answers', 'Tells the model which tools exist.'),
    r('LangGraph', 2, 'answers', 'Tells the model which tools exist.'),
    r('OpenAI Agents SDK', 1, 'crashes', 'An error for your code: tool not found.'),
    r('PydanticAI', 2, 'answers', 'Tells the model which tools exist.'),
    r('Google ADK', 2, 'answers', 'Tells the model which tools exist.'),
    r('CrewAI', 2, 'answers', 'Tells the model only: tool not found.'),
  ],
  broken: [
    r('Plain loop', 1, 'crashes', 'Our loop has no case for it.'),
    r('LangChain', 1, 'crashes', 'The error goes to your code.'),
    r('LangGraph', 1, 'crashes', 'The error goes to your code.'),
    r('OpenAI Agents SDK', 2, 'answers', 'The model only hears: an error occurred.'),
    r('PydanticAI', 1, 'crashes', 'The error goes to your code.'),
    r('Google ADK', 1, 'crashes', 'The error goes to your code.'),
    r('CrewAI', 2, 'answers', 'The model hears the text of the error.'),
  ],
};
