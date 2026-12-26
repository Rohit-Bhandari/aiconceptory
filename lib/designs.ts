// Lesson 15.1: 1,000 tasks, solved by a workflow, by an agent, or by a workflow with an agent for the rest.
interface Design {
  run: number; // dollars per run
  usual: number; // share solved if the case is usual
  unusual: number;
}
export const WORKFLOW: Design = { run: 0.02, usual: 0.97, unusual: 0.2 };
export const AGENT: Design = { run: 0.4, usual: 0.92, unusual: 0.75 };
const SORTER = 0.01; // dollars per task for deciding who gets it
const USUAL_TO_WORKFLOW = 0.95;
const UNUSUAL_TO_AGENT = 0.9;

export const NAMES = ['Workflow for everything', 'Agent for everything', 'Workflow, agent for the rest'];
export const JOBS = [
  { name: 'Sorting newsletters', failure: 0.1 },
  { name: 'Checking an invoice', failure: 10 },
  { name: 'Repairing a broken shop', failure: 100 },
];

/** `usual` is the share of usual cases (0 to 1), `failure` the cost of a failed task in dollars. */
export function designs(usual: number, failure: number) {
  const cost = (d: Design, solved: number) => d.run + failure * (1 - solved);
  const mix = (a: number, b: number) => usual * a + (1 - usual) * b;
  const share = (a: number, b: number, x: number) => x * a + (1 - x) * b;
  const all = (d: Design) => ({ cost: 1000 * mix(cost(d, d.usual), cost(d, d.unusual)), solved: mix(d.usual, d.unusual) });
  return [
    all(WORKFLOW),
    all(AGENT),
    {
      cost: 1000 * (SORTER + mix(share(cost(WORKFLOW, WORKFLOW.usual), cost(AGENT, AGENT.usual), USUAL_TO_WORKFLOW), share(cost(AGENT, AGENT.unusual), cost(WORKFLOW, WORKFLOW.unusual), UNUSUAL_TO_AGENT))),
      solved: mix(share(WORKFLOW.usual, AGENT.usual, USUAL_TO_WORKFLOW), share(AGENT.unusual, WORKFLOW.unusual, UNUSUAL_TO_AGENT)),
    },
  ];
}

export function winner(usual: number, failure: number) {
  const costs = designs(usual, failure).map((d) => d.cost);
  return costs.indexOf(Math.min(...costs));
}
