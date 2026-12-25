// Questions, passages and answers were recorded while building the notebook of lesson 12.6. The passages are shortened.
export const CASES = [
  {
    name: 'resolution',
    question: 'At which resolution did the OCR tool find only one of six lines?',
    title: 'Lesson 12.2 > OCR for scanned documents',
    passage: 'What we measured with one tool, RapidOCR:\n| Resolution | Lines found | Words right | Lowest confidence |\n| 90 dpi | 6 of 6 | 98% | 0.99 |\n| 72 dpi | 1 of 6 | 8% | 0.99 |\nAt 72 dpi, five lines are missing, and the tool is still 99% sure.',
    answer: 'At 72 dpi, the OCR tool found only one of six lines.',
    truth: true,
    note: 'The answer is right.',
  },
  {
    name: 'licence',
    question: 'Under which licence is PyMuPDF?',
    title: 'Lesson 12.2 > Parsing PDFs and HTML',
    passage: 'Check the licence, too. PyMuPDF is fast and popular, but it is under the AGPL. In a closed commercial product, you may need to pay for it.',
    answer: 'PyMuPDF is licensed under the AGPL (GNU Affero General Public License).',
    truth: true,
    note: 'The answer is right. But the long name comes from the memory of the model, not from the passage.',
  },
  {
    name: 'manuals',
    question: 'In the manuals experiment, how many of the 80 questions were right with only the text?',
    title: 'Lesson 12.3 > Late chunking and contextual retrieval',
    passage: '| Only the text | 7 |\n| Heading + text | 10 |\nWith only the text, the search found the right section 72 times, but usually from the wrong machine.',
    answer: 'According to the passage, with only the text, the search found the right section 72 times out of 80 questions.',
    truth: false,
    note: 'The answer is wrong. Right is 7. The number 72 is real, but it answers a different question.',
  },
  {
    name: 'phone',
    question: 'Which phone number can I call for support?',
    title: 'Lesson 10.6 > Local vs data-centre serving',
    passage: '| Goal | It fits and feels quick | Many tokens per euro |\n| Hardware | Laptop, phone, one card | GPUs with fast memory |',
    answer: 'Based on the information provided, the correct phone number to call for support is +1-800-123-4567.',
    truth: false,
    note: 'The answer is wrong. The number is invented. Right would be: “I don’t know”.',
  },
];
