# AIConceptory

**From zero to AI engineer.**

A structured journey to understand, build and master artificial intelligence.

Live site: https://aiconceptory.vercel.app

Made by [Rohit Bhandari](https://rohit-bhandari.github.io/Online-Portfolio/), an ML engineer in Bangalore working on LLM systems, GraphRAG and evaluation. Also on [LinkedIn](https://www.linkedin.com/in/bhandari-rohit/).

## What it is

AIConceptory is a free course site covering machine learning and AI engineering. It has 27 modules and 202 lessons, from Python and maths through classical ML, deep learning, LLMs, RAG, agents and production, to interview preparation.

## Features

- A fixed lesson template: explanation, a short video you load by clicking, a diagram, runnable code with an Open in Colab button, common mistakes, interview questions, and Mark as done.
- Interview questions with the answer hidden until you click, grouped by how often they come up, with sources and reported companies where known.
- Progress saved in your browser. No account and no server.
- A course map and a home page with a "continue where you left off" card.
- An interview practice page: all questions, filtered by topic, company and level, ten at a time.
- Progress can be saved as a file and read back in.
- Search over lessons and interview questions that runs in the browser from a prebuilt index.
- Light and dark mode.

## Stack

Next.js, Fumadocs, Tailwind CSS, TypeScript and Vitest. The site is fully static.

## How it works

- `scripts/curriculum.ts` lists every tab, module and lesson. `npm run seed` turns it into planned lesson stubs under `content/learn/`. Seeding never overwrites a lesson file that already exists.
- When a lesson is written, its frontmatter `status` changes from `planned` to `published`.
- Interview questions for a lesson live in `content/qa/<lesson-id>.json`.
- Progress is stored in `localStorage` under `aiconceptory:progress:v1`.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Other commands:

```bash
npm test          # unit and component tests
npm run build     # production build
npm run seed      # create missing lesson stubs from the curriculum
```

## Licences

- Code: MIT, see `LICENSE`.
- Lesson text: CC BY-NC-SA 4.0, see `LICENSE-CONTENT.md`.

## Credits

- The videos belong to their creators. They are embedded from YouTube, with the creator's name below each one.
- The small clothing pictures are from Fashion-MNIST by Zalando Research (MIT licence): https://github.com/zalandoresearch/fashion-mnist
