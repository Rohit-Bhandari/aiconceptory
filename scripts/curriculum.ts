// The course structure: 9 tabs, 27 modules, 202 lessons. Source: spec appendix
// (docs/design/2026-12-13-site-shell.md) and the module notes. `npm run seed` turns this into
// content/learn/. Lesson text lives in the .mdx files once written; this file only plans them.

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Lesson {
  id: string;
  number: string;
  slug: string;
  title: string;
  description: string;
  hot?: boolean;
  lab?: boolean;
  minutes: number;
  difficulty: Difficulty;
  topics: string[];
  /** Sidebar group heading (Module 23 only). */
  group?: string;
}

export interface Module {
  number: number;
  slug: string;
  title: string;
  hot?: boolean;
  lessons: Lesson[];
}

export interface Tab {
  slug: string;
  title: string;
  description: string;
  /** lucide icon name; not written to meta.json until lucide-react is wired in. */
  icon: string;
  modules: Module[];
}

// flags: h = hot, l = lab, c = long case study, b/i/a = difficulty override.
// minutes: optional; set it once a lesson is written so the page shows its real reading time.
type Entry = [slug: string, title: string, flags: string, description: string, topics: string[], minutes?: number];
type Group = { group: string };
type Item = Entry | Group;

const isGroup = (x: Item): x is Group => !Array.isArray(x);

function mod(
  number: number,
  slug: string,
  title: string,
  hot: boolean,
  base: Difficulty,
  items: Item[],
): Module {
  let group: string | undefined;
  let index = 0;
  const lessons: Lesson[] = [];
  for (const item of items) {
    if (isGroup(item)) {
      group = item.group;
      continue;
    }
    const [lslug, ltitle, flags, description, topics, minutes] = item;
    index += 1;
    const lab = flags.includes('l');
    const long = lab || flags.includes('c');
    const difficulty: Difficulty = flags.includes('a')
      ? 'advanced'
      : flags.includes('i')
        ? 'intermediate'
        : flags.includes('b')
          ? 'beginner'
          : base;
    lessons.push({
      id: `${number}-${lslug}`,
      number: `${number}.${index}`,
      slug: lslug,
      title: ltitle,
      description,
      ...(flags.includes('h') ? { hot: true } : {}),
      ...(lab ? { lab: true } : {}),
      minutes: minutes ?? (long ? 20 + (index % 3) * 5 : 10 + ((index * 5) % 6)),
      difficulty,
      topics,
      ...(group ? { group } : {}),
    });
  }
  return { number, slug, title, ...(hot ? { hot: true } : {}), lessons };
}

export const curriculum: Tab[] = [
  {
    slug: 'foundations',
    title: 'Foundations',
    description: 'Set up your tools and learn the Python and maths that everything else builds on.',
    icon: 'Compass',
    modules: [
      mod(0, 'setup', 'Setup & Python for ML', false, 'beginner', [
        ['ml-setup', 'Your ML setup: uv, Jupyter, Colab, GPUs, reproducibility', '', 'Set up a clean, repeatable ML environment on your own machine or in Colab.', ['Installing Python packages with uv', 'Jupyter and Colab: when to use which', 'GPU basics and how to get one for free', 'Seeds and config files so results repeat'], 20],
        ['numpy', 'NumPy: vectorisation and broadcasting', 'l', 'Write fast array code in NumPy instead of slow Python loops.', ['Why loops are slow and vectorised code is fast', 'Broadcasting rules with examples', 'Indexing, slicing and reshaping arrays', 'Lab: rewrite a loop-based function without loops']],
        ['pandas', 'pandas for data wrangling', '', 'Load, clean, join and summarise tabular data with pandas.', ['DataFrames, selecting and filtering rows', 'Cleaning missing and messy values', 'Group-by, merge and pivot', 'Common pandas traps and how to avoid them'], 25],
        ['pytorch-tensors', 'PyTorch tensors and autograd', 'l', 'Use PyTorch tensors and let autograd compute gradients for you.', ['Tensors vs NumPy arrays and moving to a GPU', 'How autograd records operations', 'Calling backward and reading gradients', 'Lab: fit a line using only tensors and autograd'], 30],
        ['sql-for-ml', 'SQL for ML', 'h', 'Write the joins and window-function queries that feature pipelines and interviews need.', ['Joins and when each type is the right one', 'Window functions: running totals, ranks, lags', 'Building a feature table with a query', 'Typical SQL interview questions'], 30],
      ]),
      mod(1, 'math', 'Math for ML', false, 'beginner', [
        ['vectors-matrices', 'Vectors, matrices and dot products', '', 'Read vector and matrix notation and explain what a dot product measures.', ['Vectors as points and directions', 'Matrix multiplication as transforming space', 'Dot product, similarity and projection', 'Why embeddings and PCA depend on this'], 25],
        ['eigen-svd', 'Eigendecomposition and SVD', '', 'Explain eigenvectors and the SVD and where they show up in ML.', ['Eigenvectors as directions a matrix keeps', 'Singular value decomposition in plain words', 'Low-rank approximation and compression', 'Link to PCA and embeddings'], 25],
        ['calculus-backprop', 'Calculus for backprop: gradients, chain rule, Jacobians', '', 'Apply the chain rule by hand to a small network, the core of backpropagation.', ['Derivatives and gradients as slopes', 'The chain rule step by step', 'Jacobians for vector-valued functions', 'A worked backprop example on a tiny graph'], 30],
        ['probability', 'Probability: distributions, Bayes, MLE vs MAP', 'h', 'Use Bayes theorem and tell maximum likelihood from MAP estimation.', ['Common distributions and what they model', 'Expectation and variance', 'Bayes theorem with a worked example', 'MLE vs MAP and the link to regularisation'], 30],
        ['statistics-ab-testing', 'Statistics and A/B testing', 'h', 'Design an A/B test and read its results without fooling yourself.', ['Sampling and confidence intervals', 'Hypothesis tests and p-values', 'Statistical power and sample size', 'Common A/B testing mistakes'], 30],
        ['information-theory', 'Information theory: entropy, cross-entropy, KL', '', 'Explain entropy, cross-entropy and KL divergence and why they are used as losses.', ['Entropy as average surprise', 'Cross-entropy as a loss function', 'KL divergence as a distance-like measure', 'How these connect to classification and LLM training'], 25],
        ['optimisation-gradient-descent', 'Optimisation and gradient descent', 'l', 'Implement gradient descent and its main variants and explain when each works.', ['Convex vs non-convex problems', 'Gradient descent step by step', 'Learning rate, momentum and mini-batches', 'Lab: gradient descent from scratch in NumPy'], 30],
      ]),
    ],
  },
  {
    slug: 'classical-ml',
    title: 'Classical ML',
    description: 'The fundamentals of learning from data: evaluation, core algorithms, recommenders and forecasting.',
    icon: 'ChartLine',
    modules: [
      mod(2, 'ml-fundamentals', 'ML fundamentals & evaluation', true, 'beginner', [
        ['framing-ml-problem', 'Framing an ML problem', '', 'Turn a vague business request into a well-defined ML task with a baseline and a success metric.', ['Supervised vs unsupervised and other problem types', 'Picking a success metric', 'Why a simple baseline comes first', 'When ML is the wrong tool'], 20],
        ['splits-cv-leakage', 'Data splits, cross-validation and leakage', 'h', 'Split data correctly and spot the leaks that make a model look better than it is.', ['Train, validation and test sets', 'k-fold and time-based cross-validation', 'Common kinds of data leakage', 'How to detect leakage in a project'], 30],
        ['bias-variance', 'Bias–variance, overfitting, regularisation', 'h', 'Diagnose under- and overfitting and pick the right fix.', ['Bias and variance in plain words', 'Reading learning curves', 'L1, L2 and early stopping', 'More data vs a simpler model'], 30],
        ['feature-engineering', 'Feature engineering', '', 'Prepare raw columns into features a model can use well.', ['Handling missing data', 'Encoding categorical variables', 'Scaling and normalising numbers', 'Creating features from dates and text'], 30],
        ['imbalanced-data', 'Imbalanced data', 'h', 'Handle datasets where one class is rare without fooling yourself with accuracy.', ['Why accuracy misleads on rare classes', 'Resampling and class weights', 'Threshold tuning', 'Choosing metrics for imbalance'], 30],
        ['classification-metrics', 'Classification metrics and calibration', 'h', 'Choose and explain precision, recall, F1, ROC-AUC, PR-AUC and calibration.', ['Confusion matrix, precision and recall', 'ROC-AUC vs PR-AUC and when each fits', 'What calibration means and how to check it', 'Picking a metric to match the business cost'], 30],
        ['regression-ranking-metrics', 'Regression and ranking metrics', 'h', 'Pick the right error metric for regression and ranking problems.', ['MAE, MSE, RMSE and R-squared', 'When to prefer one regression metric over another', 'MRR, MAP and NDCG for ranking', 'Worked ranking example'], 30],
      ]),
      mod(3, 'supervised-learning', 'Supervised learning algorithms', false, 'beginner', [
        ['linear-regression', 'Linear regression from scratch', 'l', 'Build linear regression in NumPy and understand what it is optimising.', ['The model and what its coefficients mean', 'Least squares and the normal equation', 'When coefficients mislead: collinearity, duplicates, outliers', 'Lab: linear regression in NumPy'], 30],
        ['logistic-regression', 'Logistic regression from scratch', 'l', 'Build logistic regression in NumPy and read its outputs as probabilities.', ['Sigmoid, log-odds and log loss', 'Training: the gradient and why there is no formula', 'Decision boundaries, separable data and regularisation', 'Lab: logistic regression in NumPy'], 30],
        ['knn-naive-bayes-svm', 'k-NN, Naive Bayes and SVMs', '', 'Explain how k-NN, Naive Bayes and SVMs work and when each is a good fit.', ['k-NN and the cost of distance', 'Naive Bayes and its independence assumption', 'SVMs, margins and the kernel trick', 'Strengths and weaknesses of each'], 30],
        ['trees-forests', 'Decision trees, bagging, random forests', '', 'Explain how trees split, why they overfit, and how bagging and forests fix that.', ['How a tree chooses splits', 'Why single trees overfit', 'Bagging and random forests', 'Reading feature importance'], 30],
        ['gradient-boosting', 'Gradient boosting', 'hi', 'Explain how boosting builds a model and why it wins on tabular data.', ['Boosting as fitting residuals step by step', 'The main hyperparameters and early stopping', 'XGBoost, LightGBM and CatBoost compared', 'Why boosting wins on many tables, and when it does not'], 30],
        ['interpretability-shap', 'Interpretability and SHAP', '', 'Explain a model prediction with feature importance and SHAP values.', ['Global vs local explanations', 'Permutation importance, partial dependence and ICE', 'SHAP values in plain words', 'Limits of explanations'], 30],
        ['choosing-a-model', 'Choosing a model', '', 'Pick a sensible model for a new problem using a practical decision guide.', ['Questions to ask about your data and constraints', 'A default order to try models in', 'Trade-offs: accuracy, speed, explainability', 'Avoiding over-engineering'], 25],
      ]),
      mod(4, 'unsupervised-recsys-timeseries', 'Unsupervised learning, recommenders & time series', false, 'intermediate', [
        ['clustering', 'Clustering', 'l', 'Group unlabelled data with k-means, DBSCAN, hierarchical clustering and GMMs.', ['k-means step by step', 'DBSCAN and density-based clusters', 'Hierarchical clustering and GMMs', 'Lab: k-means from scratch'], 30],
        ['dimensionality-reduction', 'Dimensionality reduction', 'l', 'Reduce many features to a few with PCA, t-SNE and UMAP.', ['PCA from the covariance matrix', 'What variance explained tells you', 't-SNE and UMAP for visualisation', 'Lab: PCA from scratch'], 30],
        ['anomaly-detection', 'Anomaly detection', '', 'Find unusual data points with statistical methods and isolation forests.', ['Statistical rules for outliers', 'How an isolation forest works', 'Evaluating with few labels', 'Where anomaly detection is used'], 30],
        ['recommender-systems', 'Recommender systems', 'h', 'Explain collaborative filtering, matrix factorisation and two-tower retrieval.', ['Collaborative filtering basics', 'Matrix factorisation of ratings', 'Two-tower models for retrieval', 'Cold start and evaluation'], 30],
        ['time-series-forecasting', 'Time-series forecasting', '', 'Forecast a time series with sound features and honest backtesting.', ['Trend, seasonality and stationarity', 'Lag features and GBDT forecasting', 'Backtesting without leaking the future', 'Common forecasting mistakes'], 30],
      ]),
    ],
  },
  {
    slug: 'deep-learning',
    title: 'Deep Learning',
    description: 'Neural networks, the main architectures, and the NLP and transformer ideas behind modern AI.',
    icon: 'Network',
    modules: [
      mod(5, 'neural-network-fundamentals', 'Neural network fundamentals & training', false, 'intermediate', [
        ['perceptron-to-mlp', 'From perceptron to MLP', '', 'Describe how neurons stack into a multi-layer perceptron and run a forward pass.', ['The perceptron and its limits', 'Layers, weights and biases', 'Why non-linearity matters', 'A forward pass by hand'], 30],
        ['backprop-from-scratch', 'Backprop from scratch', 'l', 'Build a tiny autograd engine and train a network with it.', ['The computation graph', 'Backward pass node by node', 'Micrograd-style engine', 'Lab: train a small MLP on your engine'], 30],
        ['activations-losses-init', 'Activations, losses, initialisation', '', 'Choose activations, loss functions and weight initialisation that train well.', ['ReLU, GELU and friends', 'Matching loss to task', 'Xavier and He initialisation', 'What goes wrong with bad choices'], 30],
        ['optimisers-lr-schedules', 'Optimisers and learning-rate schedules', 'h', 'Explain SGD, momentum and Adam/AdamW and pick a learning-rate schedule.', ['SGD and momentum', 'Adam and AdamW and what weight decay does', 'Warmup and decay schedules', 'Tuning the learning rate'], 30],
        ['normalisation-dropout-residuals', 'Normalisation, dropout, residual connections', 'h', 'Explain BatchNorm vs LayerNorm, dropout and residual connections and why they help.', ['BatchNorm vs LayerNorm', 'Dropout as regularisation', 'Residual connections and gradient flow', 'Where each is used in modern models'], 30],
        ['pytorch-training-loop', 'The PyTorch training loop', '', 'Write a complete PyTorch training loop with mixed precision and gradient clipping.', ['Dataset, DataLoader, model, loss, optimiser', 'Mixed precision and gradient accumulation', 'Gradient clipping', 'Saving and loading checkpoints'], 30],
        ['debugging-training', 'Debugging training', '', 'Find out why a network is not learning, step by step.', ['Overfit a single batch first', 'Exploding and vanishing gradients', 'Reading loss curves', 'A checklist for silent bugs'], 30],
      ]),
      mod(6, 'architectures-representations', 'Architectures & representation learning', false, 'intermediate', [
        ['cnns-resnets', 'CNNs and ResNets', '', 'Explain convolutions and why skip connections made very deep networks trainable.', ['Convolution, stride and pooling', 'Feature maps and receptive fields', 'ResNet skip connections', 'Transfer learning with pretrained CNNs'], 30],
        ['rnns-lstms', 'RNNs, LSTMs and why attention replaced them', '', 'Explain what recurrent networks solved and why attention replaced them.', ['Recurrence and hidden state', 'LSTM and GRU gates', 'Vanishing gradients over long sequences', 'Why attention won'], 30],
        ['embeddings', 'Embeddings and representation learning', '', 'Explain how embeddings turn things into vectors that capture meaning.', ['What an embedding is', 'Learning embeddings from a task', 'Similarity and nearest neighbours', 'Uses beyond text'], 25],
        ['contrastive-metric-learning', 'Contrastive and metric learning', 'ha', 'Train embeddings with contrastive losses, hard negatives and models like CLIP.', ['Triplet loss and InfoNCE', 'Hard negatives', 'SimCLR and CLIP at a high level', 'Why this matters for retrieval'], 30],
        ['autoencoders-vaes-gans', 'Autoencoders, VAEs, GANs and diffusion (intro)', 'a', 'Describe how generative models learn to create data, at an intro level.', ['Autoencoders and bottlenecks', 'VAEs and the latent space', 'GANs in one page', 'Where diffusion fits (details in Module 24)'], 30],
      ]),
      mod(7, 'nlp-transformers', 'NLP & Transformers', true, 'intermediate', [
        ['tokenisation', 'Tokenisation', 'h', 'Explain BPE, WordPiece and SentencePiece and why tokens drive cost and quality.', ['BPE step by step', 'WordPiece and SentencePiece', 'Why tokens matter for cost and multilingual text', 'Tokenisation quirks that surprise people'], 25],
        ['word2vec-to-contextual', 'From word2vec to contextual embeddings', '', 'Explain how word embeddings became context-aware.', ['word2vec and static embeddings', 'Why one vector per word is not enough', 'ELMo and the move to context', 'Bridge to transformers'], 25],
        ['self-attention', 'Self-attention from scratch', 'lh', 'Implement self-attention in PyTorch and explain queries, keys and values.', ['Queries, keys and values', 'Scaled dot-product attention', 'Multi-head attention and masking', 'Lab: attention in about 30 lines'], 28],
        ['full-transformer', 'The full Transformer', 'h', 'Describe every block of the Transformer and how they fit together.', ['Positional encodings, from sinusoidal to RoPE', 'Feed-forward blocks and residuals', 'Encoder and decoder stacks', 'Parameter and compute counts'], 28],
        ['encoder-decoder-types', 'Encoder vs decoder vs encoder-decoder', 'h', 'Choose between BERT-style, GPT-style and T5-style models for a task.', ['Encoder-only models like BERT', 'Decoder-only models like GPT', 'Encoder-decoder models like T5', 'How to choose'], 22],
        ['bi-vs-cross-encoders', 'Bi-encoders vs cross-encoders', 'h', 'Explain when to use a bi-encoder, a cross-encoder or both.', ['Sentence embeddings with SBERT', 'Bi-encoder speed vs cross-encoder accuracy', 'Retrieve then rerank', 'Latency trade-offs'], 24],
        ['classic-nlp-tasks', 'Classic NLP tasks with transformers', '', 'Fine-tune a transformer for classification, NER and extraction.', ['Text classification', 'Named entity recognition', 'Information extraction', 'Multilingual and cross-lingual models'], 26],
      ]),
    ],
  },
  {
    slug: 'llms',
    title: 'LLMs',
    description: 'How large language models are built, tuned, served and prompted.',
    icon: 'Sparkles',
    modules: [
      mod(8, 'how-llms-are-built', 'How LLMs are built', false, 'intermediate', [
        ['pretraining-data', 'Pretraining data pipelines', '', 'Describe how web-scale text becomes a clean pretraining dataset.', ['Collecting and filtering text', 'Deduplication', 'Data mixtures and quality', 'Why data matters more than tricks'], 20],
        ['scaling-laws', 'Scaling laws and compute budgets', '', 'Use scaling laws to reason about model size, data and compute.', ['What scaling laws say', 'The Chinchilla result', 'Estimating training compute', 'Where scaling laws break down'], 20],
        ['modern-architecture', 'Modern architecture: GQA, RoPE, long context, MoE', 'ha', 'Explain the architecture choices that separate modern LLMs from the original Transformer.', ['Grouped-query and multi-query attention', 'RoPE and scaling it for long context', 'Mixture-of-Experts', 'Trade-offs of each choice'], 28],
        ['multimodal-llms', 'Multimodal LLMs', '', 'Explain at a high level how language models take in images and other inputs.', ['Vision encoders plus a language model', 'Connecting modalities', 'What these models can and cannot do', 'Cost of image tokens'], 24],
        ['model-cards-benchmarks', 'Reading model cards and benchmarks', '', 'Read a model card and benchmark table critically.', ['What a model card tells you', 'Common benchmarks and what they test', 'Contamination and cherry-picking', 'Testing a model on your own task'], 22],
      ]),
      mod(9, 'post-training-fine-tuning', 'Post-training & fine-tuning', true, 'intermediate', [
        ['sft-instruction-tuning', 'SFT and instruction tuning', '', 'Explain how a base model becomes an instruction-following assistant.', ['Supervised fine-tuning data', 'Chat templates', 'What SFT can and cannot teach', 'Catastrophic forgetting'], 22],
        ['rlhf-dpo', 'RLHF and DPO', 'h', 'Explain preference alignment with reward models, PPO and DPO.', ['Preference data', 'Reward models and PPO', 'DPO and its variants', 'RLHF vs DPO trade-offs'], 25],
        ['reasoning-models', 'Reasoning models: RLVR, GRPO, test-time compute', 'ha', 'Explain how reinforcement learning from verifiable rewards builds reasoning models.', ['Verifiable rewards', 'GRPO in plain words', 'Test-time compute and long chains of thought', 'When reasoning models are worth the cost'], 25],
        ['prompt-rag-finetune', 'Prompt vs RAG vs fine-tune', 'h', 'Choose between prompting, RAG and fine-tuning for a given problem.', ['What each approach changes', 'A decision flow with examples', 'Cost and maintenance', 'How to answer this in an interview'], 22],
        ['lora-qlora', 'LoRA and QLoRA', 'l', 'Fine-tune a model cheaply with low-rank adapters.', ['The low-rank idea', 'QLoRA and 4-bit base models', 'Choosing rank and target modules', 'Lab: fine-tune a small model with LoRA'], 25],
        ['distillation-synthetic-data', 'Distillation and synthetic data', '', 'Use a bigger model to teach a smaller one, and generate training data safely.', ['Knowledge distillation', 'Synthetic data generation', 'Quality filtering', 'Risks like model collapse'], 24],
      ]),
      mod(10, 'inference-serving', 'Inference, serving & optimisation', true, 'intermediate', [
        ['decoding-strategies', 'Decoding strategies', '', 'Explain how a model picks the next token and how sampling settings change output.', ['Greedy and beam search', 'Temperature, top-k and top-p', 'Structured decoding', 'Choosing settings for a task'], 22],
        ['kv-cache-memory', 'KV cache and GPU memory math', 'h', 'Estimate how much GPU memory a model needs for weights and KV cache.', ['What the KV cache stores', 'Memory formula with a worked example', 'Why long context is expensive', 'Ways to shrink the cache'], 22],
        ['batching-pagedattention', 'Batching and PagedAttention', 'ha', 'Explain static vs continuous batching and how PagedAttention raises throughput.', ['Static vs continuous batching', 'Memory fragmentation problem', 'PagedAttention in vLLM', 'Effect on throughput'], 22],
        ['quantisation', 'Quantisation', 'h', 'Explain INT8, INT4 and FP8 quantisation and its accuracy cost.', ['Number formats', 'GPTQ and AWQ', 'FP8 and activation quantisation', 'Measuring the accuracy trade-off'], 24],
        ['flashattention-speculative', 'FlashAttention, speculative decoding, prefix caching', '', 'Explain three techniques that make inference faster.', ['FlashAttention and memory traffic', 'Speculative decoding with a draft model', 'Prefix and prompt caching', 'When each helps'], 24],
        ['serving-stacks', 'Serving stacks', '', 'Compare vLLM, SGLang, TensorRT-LLM, TGI and llama.cpp/Ollama.', ['What a serving stack does', 'Strengths of each option', 'Local vs data-centre serving', 'Picking one'], 20],
        ['latency-cost-metrics', 'Latency and cost metrics', '', 'Measure LLM serving with time to first token, throughput and cost per request.', ['Time to first token and time per output token', 'Throughput and concurrency', 'Cost per request', 'Setting latency targets'], 24],
      ]),
      mod(11, 'prompting-context', 'Prompting, structured outputs & context engineering', true, 'intermediate', [
        ['prompt-design', 'Prompt design for production', '', 'Write prompts that stay reliable when used by real systems.', ['Roles, instructions and constraints', 'Using examples well', 'Testing prompts', 'Common prompt mistakes'], 22],
        ['few-shot-cot', 'Few-shot, chain-of-thought, self-consistency', '', 'Use few-shot examples, chain-of-thought and self-consistency to improve answers.', ['Few-shot prompting', 'Chain-of-thought', 'Self-consistency voting', 'When these help and when they do not'], 22],
        ['structured-outputs-tools', 'Structured outputs and tool calling', 'h', 'Get reliable JSON and call tools from a model.', ['JSON Schema and constrained output', 'Function and tool calling flow', 'Handling invalid output', 'Design tips for schemas'], 26],
        ['context-engineering', 'Context engineering', 'h', 'Decide what goes into the context window, in what order, and what to leave out.', ['What belongs in context', 'Ordering and structure', 'Leaving things out on purpose', 'Context for agents vs single calls'], 24],
        ['long-context-caching', 'Long context, prompt caching, prompt versioning', '', 'Handle long prompts, use prompt caching and keep prompts under version control.', ['Lost in the middle', 'Prompt caching savings', 'Versioning prompts like code', 'Measuring changes'], 24],
      ]),
    ],
  },
  {
    slug: 'rag',
    title: 'RAG',
    description: 'Retrieval-augmented generation, from a minimal build to enterprise production.',
    icon: 'Search',
    modules: [
      mod(12, 'rag-foundations', 'RAG foundations', true, 'intermediate', [
        ['why-rag', 'Why RAG: the architecture', '', 'Explain why RAG exists and draw its end-to-end architecture.', ['What problem RAG solves', 'Ingest, retrieve, generate', 'Where RAG fails', 'RAG vs fine-tuning'], 20],
        ['ingesting-parsing', 'Ingesting and parsing documents', '', 'Turn PDFs, HTML, tables and scans into clean text for retrieval.', ['Parsing PDFs and HTML', 'Tables and layout', 'OCR for scanned documents', 'Keeping metadata'], 20],
        ['chunking-strategies', 'Chunking strategies', 'h', 'Choose a chunking strategy that fits your documents.', ['Fixed-size and recursive chunking', 'Structure-aware and semantic chunking', 'Late chunking and contextual retrieval', 'How chunk size affects quality'], 24],
        ['embedding-models', 'Embedding models', 'l', 'Pick, use and evaluate an embedding model for retrieval.', ['Choosing an embedding model', 'Multilingual and Matryoshka embeddings', 'Fine-tuning embeddings', 'Lab: compare two embedding models on your data'], 26],
        ['vector-search', 'Vector search and vector databases', 'h', 'Explain ANN algorithms and choose a vector database.', ['HNSW, IVF and PQ', 'pgvector, Qdrant, Milvus and others', 'Metadata filtering', 'Recall vs speed trade-off'], 24],
        ['minimal-rag-lab', 'Lab: minimal RAG from scratch', 'l', 'Build a working RAG system without any framework.', ['Chunk and embed a small corpus', 'Retrieve top results with a simple index', 'Prompt the model with retrieved text', 'Check answers against sources'], 25],
      ]),
      mod(13, 'advanced-retrieval', 'Advanced retrieval', true, 'intermediate', [
        ['hybrid-search-rrf', 'Hybrid search and RRF', 'h', 'Combine keyword and vector search with reciprocal rank fusion.', ['BM25 refresher', 'Dense plus sparse retrieval', 'Reciprocal rank fusion', 'When hybrid beats pure vectors'], 22],
        ['rerankers', 'Rerankers', 'h', 'Add a reranker to improve results and weigh its latency cost.', ['Cross-encoder rerankers', 'ColBERT-style late interaction', 'LLM rerankers', 'Latency vs quality'], 23],
        ['query-transformation', 'Query transformation', '', 'Rewrite and route queries to get better retrieval.', ['Query rewriting and multi-query', 'HyDE', 'Decomposition and routing', 'When these help'], 22],
        ['graphrag', 'GraphRAG and knowledge graphs', 'a', 'Explain when graph-based retrieval beats vector search.', ['Entity and relation extraction', 'Graph traversal for retrieval', 'Summaries over graph communities', 'Cost and when graphs are worth it'], 23],
        ['multimodal-rag', 'Multimodal RAG', '', 'Retrieve over images, tables and slides, not just text.', ['Images and tables as sources', 'ColPali-style page retrieval', 'Captioning vs native multimodal embeddings', 'Evaluation challenges'], 22],
        ['agentic-rag', 'Agentic RAG', 'a', 'Let the system retrieve iteratively and correct itself.', ['Iterative retrieval', 'Self-reflective and corrective RAG', 'Tool-based retrieval', 'Cost and control trade-offs'], 24],
        ['long-context-vs-rag', 'Long context vs RAG', 'h', 'Decide when to stuff the context window and when to retrieve.', ['What long context gives you', 'Cost and latency comparison', 'Accuracy at long lengths', 'A decision guide'], 23],
        ['semantic-caching', 'Semantic caching', '', 'Cache answers to similar questions to cut cost and latency.', ['Exact vs semantic cache', 'Similarity thresholds', 'Staleness and safety', 'Measuring the saving'], 22],
      ]),
      mod(14, 'enterprise-rag', 'Enterprise RAG in production', true, 'advanced', [
        ['access-control', 'Access control in retrieval', 'h', 'Make retrieval respect document permissions.', ['Why retrieval leaks data by default', 'ACL-aware filtering', 'Pre-filter vs post-filter', 'Testing for leaks'], 25],
        ['multi-tenancy-pii', 'Multi-tenancy, PII, compliance', 'i', 'Isolate tenant data and handle personal data in a RAG system.', ['Tenant isolation patterns', 'Finding and masking PII', 'Retention and deletion', 'Compliance basics'], 26],
        ['index-freshness', 'Keeping the index fresh', 'i', 'Keep the index in step with changing source documents.', ['Incremental indexing', 'Handling deletions', 'Versioned documents', 'Detecting stale answers'], 24],
        ['grounding-citations', 'Grounding, citations, refusing', 'i', 'Make answers cite sources and refuse when the answer is not there.', ['Grounded answers', 'Citation formats', 'Refusal behaviour', 'Checking citations'], 25],
        ['evaluating-rag', 'Evaluating RAG', 'h', 'Evaluate retrieval and generation separately and together.', ['Recall@k, MRR and nDCG', 'Faithfulness and answer relevance', 'Golden datasets', 'LLM-as-judge in RAG evals'], 27],
        ['rag-monitoring', 'Monitoring and feedback loops', 'i', 'Monitor a live RAG system and learn from user feedback.', ['What to log', 'User feedback signals', 'Latency and cost budgets', 'Closing the loop'], 26],
        ['debugging-rag', 'Debugging RAG', 'h', 'Tell a retrieval failure from a generation failure and fix it.', ['A debugging flow', 'Retrieval failure patterns', 'Generation failure patterns', 'Worked examples'], 27],
        ['rag-case-studies', 'Case studies', 'c', 'Walk through two real-style enterprise RAG designs.', ['Enterprise knowledge assistant', 'Customer-support RAG', 'Design choices and trade-offs', 'What went wrong and how it was fixed'], 30],
      ]),
    ],
  },
  {
    slug: 'agents',
    title: 'Agents',
    description: 'Building agents that work: tools, memory, harnesses, protocols, and keeping them reliable.',
    icon: 'Bot',
    modules: [
      mod(15, 'agent-fundamentals', 'Agent fundamentals', true, 'intermediate', [
        ['workflows-vs-agents', 'Workflows vs agents', 'h', 'Decide whether a problem needs an agent or a fixed workflow.', ['What makes something an agent', 'Workflows vs agents', 'When not to build an agent', 'Simple cost-benefit test'], 26],
        ['workflow-patterns', 'Workflow patterns', '', 'Use the five core workflow patterns for LLM applications.', ['Prompt chaining and routing', 'Parallelisation', 'Orchestrator-workers', 'Evaluator-optimiser'], 28],
        ['agent-loop', 'The agent loop in 100 lines', 'l', 'Build a working ReAct-style agent in about 100 lines.', ['Reason, act, observe', 'Calling tools in a loop', 'Stopping conditions', 'Lab: a 100-line agent'], 30],
        ['tool-design', 'Tool design', 'h', 'Design tools that agents use correctly.', ['Names and descriptions', 'Schemas and argument design', 'Useful error messages', 'Idempotency'], 28],
        ['planning-reflection', 'Planning, reflection, self-correction', '', 'Add planning and self-checking to an agent.', ['Plan then execute', 'Reflection and critique', 'Self-correction from errors', 'When planning hurts'], 26],
        ['memory-state', 'Memory and state', 'h', 'Give an agent short-term and long-term memory.', ['Context as short-term memory', 'Vector, episodic and semantic memory', 'Summarisation', 'State management'], 28],
      ]),
      mod(16, 'context-harness-engineering', 'Context & harness engineering', true, 'intermediate', [
        ['the-harness', 'The harness', 'h', 'Describe everything around the model that makes an agent useful and safe.', ['Tools, permissions, sandbox', 'Context and feedback loops', 'Evals as part of the harness', 'Why the harness matters as much as the model'], 26],
        ['context-budgets', 'Context budgets and compaction', '', 'Keep an agent inside its context window with compaction and truncation.', ['Context budgets', 'Compaction and summarisation', 'Truncating tool output', 'Deferred tool loading'], 26],
        ['sub-agents', 'Sub-agents', 'ha', 'Use sub-agents to isolate context and parallelise work.', ['Why isolate context', 'Delegation patterns', 'Parallel research', 'Costs and pitfalls'], 27],
        ['permissions-sandboxing', 'Permissions and sandboxing', 'a', 'Apply least privilege and approval gates to agent actions.', ['Least privilege', 'Approval gates for irreversible actions', 'Sandboxes and isolation', 'Audit logs'], 28],
        ['human-in-the-loop', 'Human-in-the-loop', '', 'Add interrupts and approvals to an agent without losing state.', ['Where humans should step in', 'Interrupts and resume', 'Reviewing agent actions', 'UX of approvals'], 26],
        ['durable-agents', 'Long-running, durable agents', 'a', 'Make agents survive failures with checkpoints and retries.', ['Checkpoints', 'Retries and idempotent steps', 'Resuming after a crash', 'Durable execution tools'], 27],
        ['coding-computer-use-agents', 'Coding and computer-use agents', '', 'Explain how coding agents and browser or computer-use agents work.', ['The coding-agent loop', 'Screen and DOM based control', 'Typical failure modes', 'Safety considerations'], 27],
      ]),
      mod(17, 'multi-agent-frameworks', 'Multi-agent systems & frameworks', false, 'intermediate', [
        ['single-vs-multi-agent', 'Single vs multi-agent', 'h', 'Decide when extra agents help and when they only add cost.', ['What multi-agent buys you', 'Coordination costs', 'Cases where one agent is better', 'A decision test'], 28],
        ['orchestration-patterns', 'Orchestration patterns', 'a', 'Compare supervisor, hierarchical, handoff and debate patterns.', ['Supervisor and hierarchical', 'Handoffs', 'Debate and voting', 'Choosing a pattern'], 27],
        ['a2a-protocol', 'The A2A protocol', 'a', 'Explain how agents talk to agents across systems with A2A.', ['What A2A standardises', 'Agent cards and tasks', 'A2A vs MCP', 'Current adoption'], 26],
        ['frameworks-compared', 'Frameworks compared', 'h', 'Compare the main agent frameworks, and know when to use none.', ['LangGraph, OpenAI Agents SDK, Claude Agent SDK', 'Google ADK, CrewAI, PydanticAI', 'When no framework is best', 'How to choose'], 28],
        ['raw-vs-langgraph', 'Lab: raw agent vs LangGraph', 'la', 'Build the same agent two ways and compare them.', ['Build it raw', 'Build it in LangGraph', 'Compare code and control', 'Compare debuggability'], 30],
      ]),
      mod(18, 'protocols-claude-ecosystem', 'Agent protocols & the Claude ecosystem', true, 'intermediate', [
        ['mcp', 'Model Context Protocol (MCP)', 'h', 'Explain MCP hosts, clients, servers and what they expose.', ['Hosts, clients and servers', 'Tools, resources and prompts', 'Transports and auth', 'Why MCP exists'], 26],
        ['build-mcp-server', 'Lab: build an MCP server', 'l', 'Build an MCP server and connect it to an assistant.', ['Define a tool', 'Run the server', 'Connect it to a client', 'Test and debug'], 30],
        ['agent-skills', 'Agent Skills', '', 'Package reusable expertise as Agent Skills.', ['What a skill contains', 'Progressive disclosure', 'Writing a good skill', 'Skills vs tools'], 24],
        ['agents-md-claude-md', 'AGENTS.md and CLAUDE.md', '', 'Write project instruction files that coding agents follow.', ['What goes in these files', 'Scope and layering', 'What to avoid', 'Keeping them current'], 23],
        ['open-standards', 'Open standards', '', 'Know which agent standards are open and who hosts them.', ['MCP, Agent Skills, AGENTS.md and A2A', 'Agentic AI Foundation', 'Why open standards matter', 'What may change'], 20],
        ['case-study-claude-code', 'Case study: Claude Code', 'c', 'Learn agent design by taking Claude Code apart piece by piece.', ['Agent loop and CLAUDE.md', 'Sub-agents, skills and hooks', 'Plugins, MCP and permission modes', 'Lessons for your own agents'], 24],
        ['comparing-assistant-stacks', 'Comparing assistant stacks', 'a', 'Compare Claude, ChatGPT/Codex and Gemini agent stacks at a concept level.', ['Shared building blocks', 'Where stacks differ', 'Portability between them', 'How to choose'], 22],
      ]),
      mod(19, 'agent-reliability', 'Agent reliability: evals, security & operations', true, 'advanced', [
        ['agent-evals', 'Agent evals', 'hi', 'Evaluate agents on outcomes and trajectories, with repeated trials.', ['Outcome vs trajectory evaluation', 'pass@k vs pass^k', 'Repeated trials', 'Regression task sets'], 25],
        ['agent-benchmarks', 'Agent benchmarks', 'i', 'Know what SWE-bench, tau-bench, GAIA and others measure.', ['SWE-bench and coding benchmarks', 'tau-bench and BFCL', 'GAIA, WebArena and OSWorld', 'Limits of benchmarks'], 23],
        ['agent-security', 'Agent security', 'h', 'Defend agents against prompt injection and data exfiltration.', ['Direct and indirect prompt injection', 'Tool poisoning', 'Data exfiltration paths', 'The OWASP Top 10 for Agentic Applications'], 25],
        ['agent-observability', 'Observability and tracing', 'i', 'Trace agent steps and replay sessions.', ['What to trace', 'OpenTelemetry GenAI conventions', 'Replaying sessions', 'Finding bad runs'], 24],
        ['agent-cost-latency', 'Cost and latency control', 'i', 'Keep agent cost and latency under control.', ['Caching', 'Model routing', 'Step limits', 'Budgets and alerts'], 25],
        ['failure-modes', 'Failure modes and fixes', '', 'Recognise and fix the common ways agents fail.', ['Loops and stalls', 'Hallucinated tool calls', 'Context rot', 'A fix for each'], 24],
        ['agent-case-studies', 'Case studies', 'c', 'Walk through reliability issues in three real-style agents.', ['Customer-support agent', 'Research agent', 'Coding agent', 'Cross-cutting lessons'], 25],
      ]),
    ],
  },
  {
    slug: 'production',
    title: 'Production',
    description: 'Evaluating, operating and governing ML and LLM systems in the real world.',
    icon: 'Rocket',
    modules: [
      mod(20, 'llm-evaluation-responsible-ai', 'LLM evaluation, guardrails & responsible AI', true, 'intermediate', [
        ['designing-evals', 'Designing evals', '', 'Design an eval suite for an LLM feature.', ['Golden sets', 'Offline vs online evals', 'A/B tests for LLM features', 'Keeping evals honest'], 24],
        ['llm-as-judge', 'LLM-as-judge', 'h', 'Use an LLM as a judge, and know its biases.', ['Rubric design', 'Calibrating against human labels', 'Known biases', 'When not to use a judge'], 24],
        ['hallucination', 'Hallucination', 'h', 'Detect and reduce hallucination in LLM output.', ['Why models hallucinate', 'Detection methods', 'Mitigation by design', 'Measuring hallucination rates'], 24],
        ['guardrails', 'Guardrails', '', 'Add input and output guardrails around an LLM.', ['Input and output filters', 'PII redaction', 'Topic restrictions', 'Refusal design'], 24],
        ['red-teaming', 'Red-teaming', 'a', 'Test an LLM system for failures and misuse.', ['What red-teaming covers', 'Attack categories', 'Running a red-team exercise', 'Turning findings into tests'], 24],
        ['responsible-ai', 'Responsible AI', '', 'Apply bias, fairness, privacy and transparency practice to a project.', ['Bias and fairness checks', 'Privacy', 'Transparency and documentation', 'Practical checklist'], 24],
      ]),
      mod(21, 'mlops', 'MLOps', true, 'intermediate', [
        ['ml-lifecycle', 'The ML lifecycle', '', 'Describe the ML lifecycle and its maturity levels.', ['Stages from data to monitoring', 'Manual to automated pipelines', 'Maturity levels', 'Roles and hand-offs'], 23],
        ['data-pipelines', 'Data pipelines and orchestration', '', 'Explain how pipelines are scheduled and orchestrated.', ['Airflow, Prefect, Dagster, Kubeflow', 'Batch vs streaming', 'Kafka at a concept level', 'Designing reliable pipelines'], 24],
        ['data-quality', 'Data quality and validation', 'h', 'Validate data before it reaches a model.', ['Schema checks', 'Data tests', 'Label quality', 'Lineage'], 24],
        ['reproducibility-tracking', 'Reproducibility and experiment tracking', '', 'Make experiments repeatable with versioning and tracking.', ['Data and model versioning with DVC', 'MLflow and W&B', 'Pinned environments', 'What to log'], 24],
        ['distributed-training', 'Distributed training', 'ha', 'Explain how large models train across many GPUs.', ['DDP and FSDP', 'DeepSpeed ZeRO', 'Data, tensor and pipeline parallelism', 'Checkpointing and spot instances'], 27],
        ['feature-stores', 'Feature stores', 'h', 'Explain feature stores and training-serving skew.', ['Online vs offline features', 'Training-serving skew', 'Point-in-time correctness', 'When you need one'], 25],
        ['testing-ml-systems', 'Testing ML systems', 'h', 'Test data, features and models, and gate releases in CI.', ['Tests for data and features', 'Behavioural tests for models', 'Quality gates in CI', 'What to test first'], 25],
        ['packaging-serving', 'Packaging and serving', '', 'Package a model and serve it in batch, online or streaming mode.', ['ONNX and TorchScript', 'Docker and Kubernetes basics', 'Triton, BentoML, Ray Serve', 'Autoscaling'], 25],
        ['safe-deployment', 'Safe deployment', 'h', 'Roll out a model safely with shadow, canary and rollback.', ['Shadow mode', 'Canary and blue-green', 'A/B rollouts', 'Rollback plans'], 25],
        ['monitoring-drift', 'Monitoring and drift', 'ha', 'Monitor a live model for drift and decay.', ['Data, concept and prediction drift', 'Delayed labels', 'Alerting and SLOs', 'What to do when drift hits'], 25],
        ['continuous-training', 'Continuous training', '', 'Set up retraining triggers and champion-challenger models.', ['Retraining triggers', 'Feedback loops', 'Champion-challenger', 'Avoiding silent degradation'], 25],
        ['governance', 'Governance', '', 'Keep an audit trail with a registry, lineage and model cards.', ['Model registry', 'Lineage and audit trails', 'Model cards', 'Regulated settings'], 25],
        ['cloud-ml-platforms', 'Cloud ML platforms', '', 'Know what SageMaker, Vertex AI and Azure ML offer.', ['Core services of each', 'Common building blocks', 'Lock-in considerations', 'When to use a platform'], 25],
        ['notebook-to-production-lab', 'Lab: notebook to production', 'la', 'Take a trained model to a tested, Dockerised and monitored service with CI.', ['Refactor notebook into code', 'Tests and Docker image', 'CI pipeline', 'Monitoring']],
      ]),
      mod(22, 'llmops', 'LLMOps', true, 'advanced', [
        ['what-changes-with-llms', 'What changes with LLMs', 'i', 'Explain how operating LLM systems differs from classic ML.', ['Non-deterministic output', 'Prompts as code', 'Evals instead of exact tests', 'New failure modes'], 25],
        ['api-vs-self-hosted', 'API vs self-hosted', 'hi', 'Compare API and self-hosted models on cost, latency, privacy and control.', ['Cost model', 'Latency and privacy', 'Control and customisation', 'GPU capacity planning'], 25],
        ['llm-gateways', 'LLM gateways', 'h', 'Put a gateway in front of models for routing and resilience.', ['Model routing', 'Fallbacks, retries, timeouts', 'Rate limits', 'Provider failover'], 25],
        ['prompt-config-management', 'Prompt and config management', 'i', 'Version and roll out prompt changes safely.', ['Versioning prompts', 'Staged rollouts', 'Rollback', 'Config as code'], 25],
        ['eval-driven-development', 'Eval-driven development', 'h', 'Use evals as CI gates and online checks.', ['Offline suites as CI gates', 'Online evals on sampled traffic', 'Regression tracking', 'Building the habit'], 25],
        ['llm-observability', 'LLM observability', 'h', 'Trace and measure an LLM application.', ['Traces and token usage', 'Time to first token and error rates', 'Quality scores', 'OpenTelemetry GenAI'], 25],
        ['cost-engineering', 'Cost engineering', 'h', 'Cut LLM costs without hurting quality.', ['Prompt and semantic caching', 'Batch APIs', 'Model cascades', 'Token budgets'], 25],
        ['fine-tuning-pipelines', 'Fine-tuning pipelines', '', 'Build a repeatable pipeline from data curation to deployed adapter.', ['Data curation', 'Training and eval', 'Registry', 'Deploying LoRA adapters'], 25],
        ['operating-self-hosted', 'Operating self-hosted models', 'a', 'Run self-hosted models in production.', ['vLLM and SGLang clusters', 'Autoscaling and scale-to-zero', 'Many LoRA adapters on one GPU', 'Capacity and cost'], 25],
        ['guardrails-incident-response', 'Guardrails and incident response', '', 'Put guardrails in the serving path and handle incidents.', ['Guardrails in serving', 'Detecting bad output', 'Incident playbook', 'Post-incident review'], 25],
        ['privacy-compliance', 'Privacy, compliance, EU AI Act', '', 'Cover PII, retention, regional hosting and EU AI Act basics.', ['PII and retention', 'Regional hosting', 'EU AI Act basics', 'Documentation to keep'], 25],
        ['gateway-eval-gate-lab', 'Lab: gateway, eval gate, tracing', 'la', 'Put one LLM feature behind a gateway with an eval gate and tracing.', ['Add a gateway', 'Eval gate in CI', 'Tracing', 'Review the results'], 25],
      ]),
      mod(23, 'ml-genai-system-design', 'ML & GenAI system design', true, 'advanced', [
        { group: 'Running the interview' },
        ['framework-time-plan', 'The framework and time plan', 'h', 'Run a system-design interview with a repeatable framework and a 45-minute plan.', ['Requirements to monitoring framework', 'A 45-minute time plan', 'What interviewers score', 'Practice structure'], 25],
        ['requirements-estimates', 'Requirements and estimates', 'h', 'Clarify requirements and make back-of-envelope estimates.', ['Business goal, users, scale', 'Latency budget and constraints', 'Requests per second, storage, cost', 'Worked estimate'], 25],
        ['metrics', 'Business, online and offline metrics', 'h', 'Connect business goals to online and offline metrics.', ['Business goal to online metric', 'Offline metrics', 'Why offline and online disagree', 'Guardrail metrics'], 25],
        ['data-and-labels', 'Data and labels', '', 'Plan data and labels, including delayed and biased ones.', ['Explicit vs implicit labels', 'Delayed labels and negative sampling', 'Labelling strategy', 'Bias in logged data'], 25],
        ['modelling-progression', 'Modelling progression and common mistakes', '', 'Justify each step from heuristic baseline to deep model, and avoid common mistakes.', ['Heuristic to simple to deep', 'Justifying each step', 'Jumping straight to the model', 'Ignoring data and monitoring'], 25],
        { group: 'Building blocks' },
        ['multi-stage-funnels', 'Multi-stage funnels', 'h', 'Explain candidate generation, ranking and re-ranking.', ['Candidate generation', 'Ranking', 'Re-ranking', 'Latency across stages'], 25],
        ['embeddings-ann-at-scale', 'Embeddings and ANN at scale', '', 'Serve embedding retrieval at scale.', ['ANN indexes at scale', 'Caching and precomputation', 'Index updates', 'Cost'], 25],
        ['batch-vs-realtime-features', 'Batch vs real-time features', '', 'Choose between batch, near-real-time and real-time features.', ['Three freshness levels', 'Cost and complexity', 'Consistency with training', 'Examples'], 25],
        ['online-experimentation', 'Online experimentation', '', 'Run A/B tests, interleaving and guardrail checks.', ['A/B tests', 'Interleaving', 'Guardrail metrics', 'Common pitfalls'], 25],
        ['feedback-loops-biases', 'Feedback loops and biases', 'h', 'Spot position bias, popularity bias, cold start and feedback loops.', ['Position and popularity bias', 'Cold start', 'Exploration with bandits', 'Breaking feedback loops'], 25],
        ['calibration-thresholds', 'Calibration, thresholds, trade-offs', '', 'Set thresholds and discuss trade-offs.', ['Calibrating scores', 'Thresholds and business rules', 'Latency, cost, quality', 'Freshness and safety'], 25],
        { group: 'Classic case studies' },
        ['feed-recommendations', 'Feed recommendations', 'c', 'Design a feed ranking system end to end.', ['Requirements and metrics', 'Candidate generation and ranking', 'Features and labels', 'Serving and monitoring'], 30],
        ['search-ranking', 'Search ranking', 'c', 'Design search ranking and query understanding.', ['Query understanding', 'Retrieval and ranking', 'Labels from clicks', 'Evaluation'], 30],
        ['ads-ctr-prediction', 'Ads click-through prediction', 'c', 'Design a CTR prediction system for ads.', ['Features and calibration', 'Model choices', 'Auction impact', 'Monitoring'], 30],
        ['fraud-detection', 'Fraud detection', 'c', 'Design fraud and risk detection for payments.', ['Labels and delays', 'Features and graph signals', 'Imbalance and thresholds', 'Adversaries and drift'], 30],
        ['content-moderation', 'Content moderation', 'c', 'Design spam and abuse moderation.', ['Policy to labels', 'Models and human review', 'Precision vs recall trade-offs', 'Adversarial change'], 30],
        ['eta-demand-forecasting', 'ETA and demand forecasting', 'c', 'Design ETA prediction and demand forecasting.', ['Targets and features', 'Model choices', 'Real-time signals', 'Evaluation'], 30],
        ['people-search-entity-resolution', 'People search and entity resolution', 'c', 'Design people and company search with entity resolution.', ['Entity resolution', 'Retrieval and ranking', 'Personalisation', 'Quality metrics'], 30],
        ['notification-ranking', 'Notification ranking', 'c', 'Design a notification ranking system.', ['Goals and guardrails', 'Candidate and scoring', 'Fatigue and volume control', 'Experimentation'], 30],
        { group: 'GenAI case studies' },
        ['enterprise-rag-assistant', 'Enterprise RAG assistant', 'c', 'Design an enterprise RAG assistant with access control.', ['Ingestion and index', 'Access control', 'Quality and evals', 'Scaling and cost'], 30],
        ['support-agent-handoff', 'Support agent with human handoff', 'c', 'Design a support agent that hands off to humans.', ['Scope and tools', 'Handoff triggers', 'Evals and safety', 'Metrics'], 30],
        ['coding-agent-harness', 'Coding-agent harness', 'c', 'Design a coding-agent harness for a team of 50 engineers.', ['Sandboxing and permissions', 'Context and repo access', 'Review flow', 'Cost and rollout'], 30],
        ['document-extraction', 'Document extraction', 'c', 'Design a document extraction pipeline for invoices and KYC.', ['Parsing and layout', 'Structured extraction', 'Validation and review', 'Accuracy monitoring'], 30],
        ['multilingual-semantic-search', 'Multilingual semantic search', 'c', 'Design a multilingual semantic search system.', ['Multilingual embeddings', 'Indexing and ranking', 'Evaluation per language', 'Latency and cost'], 30],
        ['shared-llm-serving-platform', 'Shared LLM serving platform', 'c', 'Design a multi-tenant LLM serving platform.', ['Tenancy and quotas', 'Scheduling and batching', 'Routing and adapters', 'Cost attribution'], 30],
        ['llm-eval-observability-platform', 'LLM eval and observability platform', 'c', 'Design an LLM evaluation and observability platform.', ['Trace collection', 'Eval pipelines', 'Dashboards and alerts', 'Scale and privacy'], 30],
        ['fintech-agent', 'Fintech agent that moves money', 'ch', 'Design an AI agent that may pay bills for small businesses.', ['What it may move', 'Limits and approvals', 'Ledger and reconciliation', 'Evals and rollout'], 30],
        ['refund-agent', 'Refund agent', 'ch', 'Design an AI agent that decides on refunds and pays them out.', ['Policy in code', 'Evidence and fraud', 'Paying exactly once', 'Evals and metrics'], 30],
        ['voice-ai', 'Voice AI for a phone line', 'ch', 'Design a voice AI that answers thousands of phone calls.', ['Pipeline or one model', 'Capacity and cost', 'Safety on the phone', 'Testing and rollout'], 30],
      ]),
    ],
  },
  {
    slug: 'frontier',
    title: 'Frontier',
    description: 'Where AI is heading: multimodal and voice systems, and physical AI.',
    icon: 'Telescope',
    modules: [
      mod(24, 'multimodal-generative-voice', 'Multimodal, generative & voice AI', false, 'intermediate', [
        ['vision-language-models', 'Vision-language models', '', 'Explain how vision-language models work, from CLIP to modern VLMs.', ['CLIP', 'Modern VLM designs', 'Image understanding in RAG', 'Limits'], 30],
        ['diffusion-models', 'Diffusion models', 'a', 'Explain how diffusion models generate images.', ['Adding and removing noise', 'Training objective', 'Sampling and guidance', 'Latent diffusion'], 30],
        ['speech-asr-tts', 'Speech: ASR and TTS', '', 'Explain speech recognition, speech synthesis and speech-to-speech models.', ['ASR pipeline', 'TTS pipeline', 'Speech-to-speech models', 'Quality metrics'], 30],
        ['real-time-voice-agents', 'Real-time voice agents', 'a', 'Design a real-time voice agent with low latency.', ['Streaming pipelines', 'Turn-taking and interruptions', 'Latency budgets', 'LiveKit and Pipecat'], 30],
      ]),
      mod(25, 'physical-ai', 'Physical AI', false, 'advanced', [
        ['robotics-basics', 'Robotics basics for ML engineers', '', 'Learn the robotics terms and concepts an ML engineer needs.', ['Perception', 'Control', 'Action spaces', 'Typical robot stack'], 30],
        ['imitation-learning-rl', 'Imitation learning and RL for robots', '', 'Compare imitation learning and reinforcement learning for robots.', ['Behaviour cloning', 'RL for control', 'Data collection', 'Strengths and weaknesses'], 30],
        ['vla-models', 'Vision-Language-Action models', '', 'Explain VLA models like RT-2, OpenVLA and pi0.', ['What a VLA does', 'RT-2 and OpenVLA', 'pi0-style models', 'Open problems'], 30],
        ['world-models-sim-to-real', 'World models and sim-to-real', '', 'Explain world models and how simulation transfers to reality.', ['World models', 'Simulation', 'Sim-to-real gap', 'Domain randomisation'], 30],
        ['embodied-agents', 'Embodied agents', '', 'See where embodied AI is heading.', ['Embodied agents', 'Language as an interface', 'Current limits', 'What to watch'], 30],
      ]),
    ],
  },
  {
    slug: 'interview-prep',
    title: 'Interview Prep',
    description: 'A playbook for ML and AI engineering interviews, from coding rounds to behavioural.',
    icon: 'Briefcase',
    modules: [
      mod(26, 'interview-playbook', 'Interview playbook', true, 'intermediate', [
        ['ml-coding-round', 'ML coding round', 'l', 'Implement attention, k-means, logistic regression, backprop and a tokenizer from scratch.', ['Attention from scratch', 'k-means and logistic regression', 'Backprop', 'A tokenizer'], 30],
        ['paper-discussions', 'Paper discussions', '', 'Read and present a paper in 10 minutes.', ['Reading a paper fast', 'A 10-minute structure', 'Handling questions', 'Practice papers'], 30],
        ['project-deep-dives', 'Project deep-dives', '', 'Tell the story of a system you shipped.', ['Problem and metric', 'Trade-offs', 'Result', 'Likely follow-ups'], 30],
        ['system-design-mocks', 'System design mocks', 'ac', 'Practise ten timed mock system-design prompts.', ['Timed prompts', 'How to self-score', 'Common gaps', 'Review checklist'], 30],
        ['behavioural-rounds', 'Behavioural rounds', '', 'Prepare stories on failures, ownership and build vs buy.', ['Failures in production', 'Ownership', 'Build vs buy', 'Story structure'], 28],
      ]),
    ],
  },
];
