/** A one-page paper with a trap in it. Reading costs minutes; what one has read decides which questions one can answer. */
export type Part = { id: string; name: string; minutes: number; text: string };
export const BUDGET = 10;
export const PARTS: Part[] = [
  { id: 'abstract', name: 'Title and abstract', minutes: 1, text: 'CrumbFormer: a transformer predicts how many rolls are left over. Every evening, bakeries throw away bread. We present CrumbFormer, a transformer for daily sales. It lowers the error by 31% compared with the usual method.' },
  { id: 'intro', name: 'Introduction', minutes: 3, text: 'Bread is important. A lot of it is thrown away. Forecasts help. Transformers have changed language and pictures. It is therefore natural to use them for rolls. Our contributions: a new model, a new data set, very good results.' },
  { id: 'related', name: 'Related work', minutes: 2, text: 'Some forecast with last week’s numbers [1], some with boosted trees [2–9], some with neural networks [10–24]. None of them has used our model.' },
  { id: 'method', name: 'Method', minutes: 3, text: 'In: the sales of the last 28 days, and tomorrow’s weather. Four layers, eight heads, 2.1 million weights. Out: one number, the rolls sold tomorrow. Then half a page of formulas.' },
  { id: 'figure', name: 'Figure 1', minutes: 1, text: 'A box diagram. 28 days of sales and tomorrow’s weather go in on the left, “rolls tomorrow” comes out on the right.' },
  { id: 'table', name: 'Table 1: results', minutes: 1, text: 'Error in rolls per day. Bakery A: same as last week 41, boosted trees 35, CrumbFormer 24. Bakery B: same as last week 38, boosted trees 22, CrumbFormer 23.' },
  { id: 'ablation', name: 'Table 2: leaving parts out', minutes: 1, text: 'Bakery A. CrumbFormer 24. CrumbFormer without the weather 33. Boosted trees with the weather 25.' },
  { id: 'limits', name: 'Limitations', minutes: 1, text: 'Two bakeries in one town, June to August. No public holidays, no winter.' },
  { id: 'end', name: 'Conclusion', minutes: 1, text: 'We have presented CrumbFormer. It lowers the error by 31%. In future, we want to forecast cakes as well.' },
  { id: 'appendix', name: 'Appendix: settings', minutes: 2, text: 'CrumbFormer: the best of 60 settings. Boosted trees: standard settings, without the weather.' },
];
export type Question = { ask: string; from: string[]; options: string[]; right: number; why: string };
export const QUESTIONS: Question[] = [
  { ask: 'What goes in, and what comes out?', from: ['figure', 'method'], options: ['28 days of sales and tomorrow’s weather → rolls tomorrow', 'A photo of the shelf → rolls left over', 'Last week’s sales → rolls for the whole week'], right: 0, why: 'Figure 1 shows it in one look. The method section needs three minutes for the same.' },
  { ask: 'Does it always beat the usual method?', from: ['table'], options: ['Yes, by 31%', 'Only in one of the two bakeries', 'No, never'], right: 1, why: 'The 31% is (35 − 24) / 35, and only applies to bakery A. In B, the boosted trees are slightly better: 22 against 23.' },
  { ask: 'Where does the improvement come from?', from: ['ablation'], options: ['From the transformer', 'From the many weights', 'Almost entirely from the weather'], right: 2, why: 'Without the weather, the error rises from 24 to 33. And boosted trees that are given the weather reach 25.' },
  { ask: 'Was the comparison fair?', from: ['appendix'], options: ['Yes, both with the same effort', 'No: 60 settings tried against none, and only one was given the weather', 'It doesn’t say'], right: 1, why: 'It’s in the appendix, where hardly anybody looks. That’s exactly why one looks there.' },
  { ask: 'Where would you not rely on it?', from: ['limits'], options: ['At Christmas, in winter, in another town', 'With large bakeries', 'At weekends'], right: 0, why: 'Two bakeries, one town, one summer. The abstract doesn’t mention it.' },
];
export const minutes = (read: string[]) => PARTS.filter((p) => read.includes(p.id)).reduce((s, p) => s + p.minutes, 0);
export const covered = (read: string[]) => QUESTIONS.filter((q) => q.from.some((f) => read.includes(f))).length;
