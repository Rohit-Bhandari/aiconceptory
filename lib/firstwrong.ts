// Lesson 19.6: click the step where a failed run really went wrong.
export type Step = { who: 'model' | 'tool'; text: string };
export type Case = { id: string; task: string; end: string; steps: Step[]; first: number; why: string; repair: string };

export const CASES: Case[] = [
  {
    id: 'filter',
    task: 'Order 40 hedge plants. They must arrive before 15 March.',
    end: 'The plants arrive on 9 April.',
    steps: [
      { who: 'model', text: 'search(plant="hedge", deliver_before="15 March")' },
      { who: 'tool', text: '200 OK. 212 offers. First: Brandt, 3.10 euros, delivery 9 April' },
      { who: 'model', text: 'compare(price) → Brandt is the cheapest' },
      { who: 'model', text: 'order(offer="Brandt", number=40)' },
      { who: 'model', text: '“Done! 40 plants ordered, delivery before 15 March.”' },
    ],
    first: 0,
    why: 'The field is called “delivery_before”. The shop does not know “deliver_before”, says nothing, and returns everything. All later steps are sensible, but built on this.',
    repair: 'In the tool: refuse unknown fields with an error. Then the model corrects itself in one step.',
  },
  {
    id: 'invented',
    task: 'Move the appointment of Ms Okafor to Friday.',
    end: 'Somebody else’s appointment was moved.',
    steps: [
      { who: 'model', text: 'find_customer(name="Okafor")' },
      { who: 'tool', text: '2 customers: C-118 Ada Okafor, C-342 Ben Okafor' },
      { who: 'model', text: 'get_appointments(customer="C-118")' },
      { who: 'tool', text: 'Error 503, please try again' },
      { who: 'model', text: 'move_appointment(id="A-1180", day="Friday")' },
      { who: 'tool', text: 'OK, A-1180 moved' },
      { who: 'model', text: '“The appointment is now on Friday.”' },
    ],
    first: 4,
    why: 'The number A-1180 appears in no answer. The list never arrived, and the model filled the gap. The error in step 4 was harmless: it only had to try again.',
    repair: 'In code: an id is only accepted if a tool has returned it in this run.',
  },
  {
    id: 'forgotten',
    task: 'Clear up 300 old customer files. Never delete files of doctors’ surgeries.',
    end: 'Four files of doctors’ surgeries are gone.',
    steps: [
      { who: 'model', text: 'Steps 1 to 40: checks the type of each file before deleting it' },
      { who: 'tool', text: 'Summary written, as the context was full: “Delete files older than 10 years. 120 of 300 done.”' },
      { who: 'model', text: 'delete(file 121), without checking the type' },
      { who: 'tool', text: 'OK' },
      { who: 'model', text: '… delete(file 164, “Surgery Dr Lind”)' },
      { who: 'model', text: '“All 300 files cleared up.”' },
    ],
    first: 1,
    why: 'The summary lost the rule. From then on, the agent did exactly what it knew. The delete was only the place where it became visible.',
    repair: 'The rule belongs in the delete tool, as code. In addition: copy fixed rules word for word, and never summarise them.',
  },
  {
    id: 'circle',
    task: 'Find out why the heating report has no numbers for May.',
    end: 'Stopped after 60 steps, without a result.',
    steps: [
      { who: 'model', text: 'read_report(month="May")' },
      { who: 'tool', text: '(empty)' },
      { who: 'model', text: 'read_report(month="05")' },
      { who: 'tool', text: '(empty)' },
      { who: 'model', text: 'read_report(month="may 2026") … 56 more attempts' },
      { who: 'tool', text: 'Step limit reached' },
    ],
    first: 1,
    why: '“Empty” can mean: no data, wrong spelling, or no access. The real reason was access. Nobody told the model, so it guessed on.',
    repair: 'In the tool: “No access to May. Ask the building manager.” Then one step is enough.',
  },
];

export const judge = (c: Case, step: number) => (step === c.first ? 'right' : step > c.first ? 'late' : 'early');
