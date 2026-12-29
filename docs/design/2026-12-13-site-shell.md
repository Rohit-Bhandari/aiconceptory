# Design: the website shell (step 1)

Date: 13 Dec 2026 · Status: approved

## Name

- **AIConceptory** (a "conceptory": a place where AI concepts are made clear). Renamed from GyanStack on 2026-12-14 because an AI/ML learning company in Bengaluru already uses that name. Written AIConceptory in text; the logo wordmark
  can be set in capitals.
- Tagline: **From zero to AI engineer.**
- Description line: *A structured journey to understand, build and master artificial
  intelligence.*

## What this step is

Build the whole website first, with every lesson listed but greyed out. The lesson
content comes later, one module at a time, so each lesson gets full attention.

At the end of this step:

- The site is live on a free Vercel address and the code is in a public GitHub repo.
- A visitor can see the whole course: 9 tabs, 27 modules, 202 lessons.
- Every lesson has its own page. Until it's written, the page shows what the lesson
  will cover and a "Not written yet" note, and the lesson is greyed out in the menu.
- Everything a written lesson needs already works (video embed, interview questions,
  progress button, math, diagrams, code), shown on one sample page so it can be checked.

## Why

- The course should be built and published now, from scratch to expert, in order.
- Hiring managers are likely to read the repo and the site, so both must look careful and clean.
- Doing the shell first means content sessions later only write content.

## Goals

- Easy to follow: always clear where the learner is, what is next, and what is finished.
- Pleasant to read for a long time: calm colours, short lines, good spacing.
- Interactive where it helps learning, not as decoration.
- Free to run: nothing that needs a paid plan.

## Not in this step

- Writing lesson content (next steps, module by module, starting at Module 0).
- Accounts and login (Stage 2 of the original plan).
- Practice mode with spaced repetition (Stage 3).
- Videos themselves (scripts and animation code are written later; the owner renders and uploads them).

## Things that would make it a failure even if it works

- Looks like a generic template.
- Pages that are slow, or that jump around while loading.
- Hard to read on a phone.
- Anything that costs money to keep running.

## Constraints

- Free only: GitHub (public repo), Vercel Hobby plan, free fonts, open-source libraries.
- Videos are never stored on Vercel. They're embedded from YouTube and load only when clicked.
- No personal email or secrets in the repo.

## Approaches considered

1. **Fumadocs on Next.js (chosen).** Free, open-source docs framework. Gives the same
   layout as Dave Ebbelaar's Python for AI site (tabs, sidebar, search, dark mode) and lets us add our own
   components: progress tracking, interview-question cards, interactive demos.
   Deploys to Vercel for free.
2. **Mintlify (what that site uses).** Fastest to start, but it's a hosted product: limited
   custom components, no progress tracking, and the site lives on their platform.
3. **Nextra.** Also free and similar, but fewer built-in pieces for search and page
   layout than Fumadocs, so more to build ourselves.

## How the site is organised

- **Tabs across the top (9):** Foundations · Classical ML · Deep Learning · LLMs · RAG ·
  Agents · Production · Frontier · Interview Prep.
- **Sidebar on the left:** the tab's modules as headings, lessons under them. Each lesson
  shows a small tick when the learner has finished it, a 🔥 if it's often asked in interviews,
  and is greyed out if not written yet.
- **"On this page" list on the right** for longer lessons.
- **Search** (Ctrl K) across all lessons. Built in, free, runs without a server.
- **Light and dark mode.**

## Pages

1. **Home page.** Opens with a small live demo: a ball rolling down a "loss landscape"
   (gradient descent, the idea under most of ML). A slider sets the learning
   rate, and the ball settles, overshoots or bounces. One line of text explains what is
   happening. Below it: the course route (Part 1 → Part 8, since it really is a sequence),
   what a lesson looks like, a "continue where you left off" card for returning
   visitors, a short FAQ, and a footer with the GitHub link.
2. **Course map.** All parts and modules on one page with the learner's progress for each.
3. **Lesson pages** (202). Same template for all, so learners always know where things are:
   1. Header: module, title, reading time, difficulty, 🔥 if interview-hot
   2. The explanation
   3. A video (click to load) or an interactive demo
   4. Diagram
   5. Code (with an "Open in Colab" button)
   6. Common mistakes
   7. Interview questions: the question shows first, a click shows the answer;
      each one is marked must-know, often asked, or senior-level
   8. "Mark as done" and "Next lesson"
4. **About page.** What the course is, who it's for, how the interview questions are
   researched, and credits for any embedded videos.

## Progress (Stage 1 of the original plan)

- "Mark as done" saves to the visitor's own browser. No login, no database.
- The sidebar ticks, the course map, and the home page "continue" card read from it.
- Saved as one record per lesson: `lesson_id, status, completed_at, quiz_score`, as in
  the original plan, so moving to accounts later is simple.

## Look and feel

Taken from the two 21st.dev designs chosen as references (Stridewell and Tessel): warm paper
background, a warm dark mode instead of pure black, one strong orange-red colour used
sparingly, sage green, clean sans-serif type, and real product UI shown on the home page.

Made specific to this course:

- The page background has a very faint graph-paper grid, like a maths notebook.
- Orange-red has one meaning: action and "interview-hot" (buttons, 🔥, current lesson).
- Sage green has one meaning: done (ticks, progress rings).
- No decorative capital-letter labels above every heading; numbers only where things
  really are in order (parts and modules).
- Only one animated moment: the home page demo. Everything else moves only when the reader
  clicks it.

Colours

| Role | Light | Dark |
|---|---|---|
| Paper (background) | `#F7F4EE` | `#1B1916` |
| Ink (text) | `#24211C` | `#ECE6DA` |
| Muted text and greyed lessons | `#756E62` | `#8E877B` |
| Orange-red (action, interview-hot) | `#C93F14` | `#FF6B3D` |
| Sage (done) | `#527045` | `#8DAE7A` |
| Grid lines and borders | `#E6E0D4` | `#2C2925` |

Light-mode muted, orange-red and sage were darkened slightly from the first draft
(`#8B8478`, `#E04A1E`, `#5F7F4F`) so text meets WCAG AA contrast (4.5:1) on paper.

Fonts (free, Google Fonts): **Instrument Sans** for all text, **JetBrains Mono** for code
only. Body text line length kept under about 75 characters.

Must also: work on phones, work with the keyboard (visible focus), respect "reduce motion"
settings, and meet colour-contrast standards.

## Where things live (for the builder)

- Folder: `F:\dev\ml-learning-site`, public GitHub repo, auto-deploys to Vercel.
- The lesson list is one data file (the appendix below), with a stable id per lesson.
  The sidebar, course map, greyed-out state and progress all read from it.
- Interview questions are stored as data (one record per question), so the
  practice mode can reuse them later and new questions can be copied to Notion.
- Licence: MIT for code, CC BY-NC-SA 4.0 for lesson text.

## Checks before calling it done

- The site builds with no errors and every lesson page opens.
- Progress: mark done, reload, still done; sidebar and course map update.
- Automated browser check of home, a greyed lesson, the sample lesson, search, dark mode
  and phone size, with screenshots reviewed.
- Free-plan check: no paid service used, no video files in the repo.

## Left to the builder

Exact spacing and type sizes, component details, the sample page's placeholder text,
and the home page demo's maths.

---

## Appendix: lesson list (202 lessons)

🔥 = asked very often in interviews · 🛠️ = build-it-from-scratch lab

### Tab 1 · Foundations

**Module 0 · Setup & Python for ML**
0.1 Your ML setup: uv, Jupyter, Colab, GPUs, reproducibility ·
0.2 NumPy: vectorisation and broadcasting 🛠️ ·
0.3 pandas for data wrangling ·
0.4 PyTorch tensors and autograd 🛠️ ·
0.5 SQL for ML 🔥

**Module 1 · Math for ML**
1.1 Vectors, matrices and dot products ·
1.2 Eigendecomposition and SVD ·
1.3 Calculus for backprop: gradients, chain rule, Jacobians ·
1.4 Probability: distributions, Bayes, MLE vs MAP 🔥 ·
1.5 Statistics and A/B testing 🔥 ·
1.6 Information theory: entropy, cross-entropy, KL ·
1.7 Optimisation and gradient descent 🛠️

### Tab 2 · Classical ML

**Module 2 · ML fundamentals & evaluation 🔥**
2.1 Framing an ML problem ·
2.2 Data splits, cross-validation and leakage 🔥 ·
2.3 Bias–variance, overfitting, regularisation 🔥 ·
2.4 Feature engineering ·
2.5 Imbalanced data 🔥 ·
2.6 Classification metrics and calibration 🔥 ·
2.7 Regression and ranking metrics 🔥

**Module 3 · Supervised learning algorithms**
3.1 Linear regression from scratch 🛠️ ·
3.2 Logistic regression from scratch 🛠️ ·
3.3 k-NN, Naive Bayes and SVMs ·
3.4 Decision trees, bagging, random forests ·
3.5 Gradient boosting 🔥 ·
3.6 Interpretability and SHAP ·
3.7 Choosing a model

**Module 4 · Unsupervised learning, recommenders & time series**
4.1 Clustering 🛠️ ·
4.2 Dimensionality reduction 🛠️ ·
4.3 Anomaly detection ·
4.4 Recommender systems 🔥 ·
4.5 Time-series forecasting

### Tab 3 · Deep Learning

**Module 5 · Neural network fundamentals & training**
5.1 From perceptron to MLP ·
5.2 Backprop from scratch 🛠️ ·
5.3 Activations, losses, initialisation ·
5.4 Optimisers and learning-rate schedules 🔥 ·
5.5 Normalisation, dropout, residual connections 🔥 ·
5.6 The PyTorch training loop ·
5.7 Debugging training

**Module 6 · Architectures & representation learning**
6.1 CNNs and ResNets ·
6.2 RNNs, LSTMs and why attention replaced them ·
6.3 Embeddings and representation learning ·
6.4 Contrastive and metric learning 🔥 ·
6.5 Autoencoders, VAEs, GANs and diffusion (intro)

**Module 7 · NLP & Transformers 🔥**
7.1 Tokenisation 🔥 ·
7.2 From word2vec to contextual embeddings ·
7.3 Self-attention from scratch 🛠️ 🔥 ·
7.4 The full Transformer 🔥 ·
7.5 Encoder vs decoder vs encoder-decoder 🔥 ·
7.6 Bi-encoders vs cross-encoders 🔥 ·
7.7 Classic NLP tasks with transformers

### Tab 4 · LLMs

**Module 8 · How LLMs are built**
8.1 Pretraining data pipelines ·
8.2 Scaling laws and compute budgets ·
8.3 Modern architecture: GQA, RoPE, long context, MoE 🔥 ·
8.4 Multimodal LLMs ·
8.5 Reading model cards and benchmarks

**Module 9 · Post-training & fine-tuning 🔥**
9.1 SFT and instruction tuning ·
9.2 RLHF and DPO 🔥 ·
9.3 Reasoning models: RLVR, GRPO, test-time compute 🔥 ·
9.4 Prompt vs RAG vs fine-tune 🔥 ·
9.5 LoRA and QLoRA 🛠️ ·
9.6 Distillation and synthetic data

**Module 10 · Inference, serving & optimisation 🔥**
10.1 Decoding strategies ·
10.2 KV cache and GPU memory math 🔥 ·
10.3 Batching and PagedAttention 🔥 ·
10.4 Quantisation 🔥 ·
10.5 FlashAttention, speculative decoding, prefix caching ·
10.6 Serving stacks ·
10.7 Latency and cost metrics

**Module 11 · Prompting, structured outputs & context engineering 🔥**
11.1 Prompt design for production ·
11.2 Few-shot, chain-of-thought, self-consistency ·
11.3 Structured outputs and tool calling 🔥 ·
11.4 Context engineering 🔥 ·
11.5 Long context, prompt caching, prompt versioning

### Tab 5 · RAG

**Module 12 · RAG foundations 🔥**
12.1 Why RAG: the architecture ·
12.2 Ingesting and parsing documents ·
12.3 Chunking strategies 🔥 ·
12.4 Embedding models 🛠️ ·
12.5 Vector search and vector databases 🔥 ·
12.6 Lab: minimal RAG from scratch 🛠️

**Module 13 · Advanced retrieval 🔥**
13.1 Hybrid search and RRF 🔥 ·
13.2 Rerankers 🔥 ·
13.3 Query transformation ·
13.4 GraphRAG and knowledge graphs ·
13.5 Multimodal RAG ·
13.6 Agentic RAG ·
13.7 Long context vs RAG 🔥 ·
13.8 Semantic caching

**Module 14 · Enterprise RAG in production 🔥**
14.1 Access control in retrieval 🔥 ·
14.2 Multi-tenancy, PII, compliance ·
14.3 Keeping the index fresh ·
14.4 Grounding, citations, refusing ·
14.5 Evaluating RAG 🔥 ·
14.6 Monitoring and feedback loops ·
14.7 Debugging RAG 🔥 ·
14.8 Case studies

### Tab 6 · Agents

**Module 15 · Agent fundamentals 🔥**
15.1 Workflows vs agents 🔥 ·
15.2 Workflow patterns ·
15.3 The agent loop in 100 lines 🛠️ ·
15.4 Tool design 🔥 ·
15.5 Planning, reflection, self-correction ·
15.6 Memory and state 🔥

**Module 16 · Context & harness engineering 🔥**
16.1 The harness 🔥 ·
16.2 Context budgets and compaction ·
16.3 Sub-agents 🔥 ·
16.4 Permissions and sandboxing ·
16.5 Human-in-the-loop ·
16.6 Long-running, durable agents ·
16.7 Coding and computer-use agents

**Module 17 · Multi-agent systems & frameworks**
17.1 Single vs multi-agent 🔥 ·
17.2 Orchestration patterns ·
17.3 The A2A protocol ·
17.4 Frameworks compared 🔥 ·
17.5 Lab: raw agent vs LangGraph 🛠️

**Module 18 · Agent protocols & the Claude ecosystem 🔥**
18.1 Model Context Protocol (MCP) 🔥 ·
18.2 Lab: build an MCP server 🛠️ ·
18.3 Agent Skills ·
18.4 AGENTS.md and CLAUDE.md ·
18.5 Open standards ·
18.6 Case study: Claude Code ·
18.7 Comparing assistant stacks

**Module 19 · Agent reliability: evals, security & operations 🔥**
19.1 Agent evals 🔥 ·
19.2 Agent benchmarks ·
19.3 Agent security 🔥 ·
19.4 Observability and tracing ·
19.5 Cost and latency control ·
19.6 Failure modes and fixes ·
19.7 Case studies

### Tab 7 · Production

**Module 20 · LLM evaluation, guardrails & responsible AI 🔥**
20.1 Designing evals ·
20.2 LLM-as-judge 🔥 ·
20.3 Hallucination 🔥 ·
20.4 Guardrails ·
20.5 Red-teaming ·
20.6 Responsible AI

**Module 21 · MLOps 🔥**
21.1 The ML lifecycle ·
21.2 Data pipelines and orchestration ·
21.3 Data quality and validation 🔥 ·
21.4 Reproducibility and experiment tracking ·
21.5 Distributed training 🔥 ·
21.6 Feature stores 🔥 ·
21.7 Testing ML systems 🔥 ·
21.8 Packaging and serving ·
21.9 Safe deployment 🔥 ·
21.10 Monitoring and drift 🔥 ·
21.11 Continuous training ·
21.12 Governance ·
21.13 Cloud ML platforms ·
21.14 Lab: notebook to production 🛠️

**Module 22 · LLMOps 🔥**
22.1 What changes with LLMs ·
22.2 API vs self-hosted 🔥 ·
22.3 LLM gateways 🔥 ·
22.4 Prompt and config management ·
22.5 Eval-driven development 🔥 ·
22.6 LLM observability 🔥 ·
22.7 Cost engineering 🔥 ·
22.8 Fine-tuning pipelines ·
22.9 Operating self-hosted models ·
22.10 Guardrails and incident response ·
22.11 Privacy, compliance, EU AI Act ·
22.12 Lab: gateway, eval gate, tracing 🛠️

**Module 23 · ML & GenAI system design 🔥**
Running the interview:
23.1 The framework and time plan 🔥 ·
23.2 Requirements and estimates 🔥 ·
23.3 Business, online and offline metrics 🔥 ·
23.4 Data and labels ·
23.5 Modelling progression and common mistakes
Building blocks:
23.6 Multi-stage funnels 🔥 ·
23.7 Embeddings and ANN at scale ·
23.8 Batch vs real-time features ·
23.9 Online experimentation ·
23.10 Feedback loops and biases 🔥 ·
23.11 Calibration, thresholds, trade-offs
Classic case studies:
23.12 Feed recommendations ·
23.13 Search ranking ·
23.14 Ads click-through prediction ·
23.15 Fraud detection ·
23.16 Content moderation ·
23.17 ETA and demand forecasting ·
23.18 People search and entity resolution ·
23.19 Notification ranking
GenAI case studies:
23.20 Enterprise RAG assistant ·
23.21 Support agent with human handoff ·
23.22 Coding-agent harness ·
23.23 Document extraction ·
23.24 Multilingual semantic search ·
23.25 Shared LLM serving platform ·
23.26 LLM eval and observability platform ·
23.27 Fintech agent that moves money 🔥 ·
23.28 Refund agent 🔥 ·
23.29 Voice AI for a phone line 🔥

### Tab 8 · Frontier

**Module 24 · Multimodal, generative & voice AI**
24.1 Vision-language models ·
24.2 Diffusion models ·
24.3 Speech: ASR and TTS ·
24.4 Real-time voice agents

**Module 25 · Physical AI**
25.1 Robotics basics for ML engineers ·
25.2 Imitation learning and RL for robots ·
25.3 Vision-Language-Action models ·
25.4 World models and sim-to-real ·
25.5 Embodied agents

### Tab 9 · Interview Prep

**Module 26 · Interview playbook 🔥**
26.1 ML coding round 🛠️ ·
26.2 Paper discussions ·
26.3 Project deep-dives ·
26.4 System design mocks ·
26.5 Behavioural rounds
