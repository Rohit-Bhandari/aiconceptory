// A rule-of-thumb guide for lesson 3.7: given a few facts about the problem,
// suggest an order of models to try. Defaults, not laws: validation decides.

export type DataKind = 'table' | 'text' | 'media' | 'series';
export type DataSize = 'none' | 'small' | 'medium' | 'large';
export type Explain = 'required' | 'nice';
export type Latency = 'tight' | 'normal' | 'batch';

export type Answers = { kind: DataKind; size: DataSize; explain: Explain; latency: Latency };
export type Advice = { ladder: string[]; notes: string[] };

const BASELINE: Record<DataKind, string> = {
  table: 'A baseline: predict the majority class or the average, plus any simple rule the team already uses',
  text: 'A baseline: the majority class, or a keyword rule',
  media: 'A baseline: the majority class',
  series: 'A baseline: repeat the last value, or the value from one season ago (a seasonal naive forecast)',
};

export function recommend(a: Answers): Advice {
  const ladder = [BASELINE[a.kind]];
  const notes: string[] = [];

  if (a.size === 'none') {
    if (a.kind === 'table' || a.kind === 'series')
      return {
        ladder: [
          'Get labels first: even a few hundred well-chosen examples change what is possible',
          'Meanwhile, unsupervised methods (Module 4): clustering to find groups, anomaly detection to flag the unusual',
        ],
        notes: ['Without labels there is nothing to validate a supervised model against.'],
      };
    return {
      ladder: [
        a.kind === 'text'
          ? 'A large language model used zero-shot or with a few examples in the prompt (Module 11)'
          : 'A pretrained model used zero-shot, such as CLIP for images',
        'Label a few hundred examples, then train a small classifier on pretrained embeddings',
      ],
      notes: ['Check the zero-shot model on a small labelled sample before trusting it.'],
    };
  }

  if (a.kind === 'table') {
    if (a.explain === 'required') {
      ladder.push(
        'Logistic or linear regression with regularisation and a few well-understood features',
        'A small decision tree or a scorecard if the rules must be readable',
        'Gradient boosting with monotonic constraints and SHAP reason codes, only if the policy allows it and the gain is worth it',
      );
      notes.push('In regulated decisions (credit, hiring, insurance) a simpler model you can defend often beats a slightly more accurate one you cannot.');
    } else if (a.size === 'small') {
      ladder.push(
        'Regularised logistic or linear regression',
        'A random forest',
        'A tabular foundation model such as TabPFN, if you have a GPU: strong on small tables with no tuning',
      );
      notes.push('With few rows, use cross-validation, not one split: one lucky split can crown the wrong model.');
    } else {
      ladder.push(
        'Regularised logistic or linear regression, as a strong simple reference',
        'Gradient boosting (LightGBM, XGBoost, CatBoost or scikit-learn HistGradientBoosting) with early stopping',
      );
      if (a.size === 'large') ladder.push('A neural network only if there are many high-cardinality IDs or text fields that need learned embeddings');
      else ladder.push('A random forest as a robust check, or a tabular foundation model if the table is within its size limits');
      notes.push('Gradient boosting is the default for tables of this size; spend effort on features and validation before exotic models.');
    }
  } else if (a.kind === 'text') {
    if (a.size === 'small') ladder.push('TF-IDF features with logistic regression or Naive Bayes', 'Pretrained sentence embeddings with logistic regression', 'A large language model with a few examples in the prompt');
    else ladder.push('TF-IDF with logistic regression, as a fast reference', 'Fine-tune a small pretrained transformer', a.size === 'large' ? 'A larger fine-tuned model, if the gain pays for its cost' : 'Pretrained embeddings with a simple classifier, if fine-tuning is too slow');
  } else if (a.kind === 'media') {
    ladder.push('Pretrained embeddings with logistic regression (no training of the network)', 'Fine-tune a pretrained network (transfer learning)');
    if (a.size === 'large') ladder.push('Train or fully fine-tune a large network, only with lots of data and compute');
    notes.push('Do not train an image or audio network from scratch unless you have a very large labelled set.');
  } else {
    if (a.size === 'small') ladder.push('Exponential smoothing or ARIMA for each series', 'Linear regression on lags and calendar features');
    else ladder.push('Gradient boosting on lag, rolling and calendar features, across many series at once', 'A deep or foundation forecasting model, if there are many related series');
    notes.push('Tree models cannot extrapolate a trend: forecast the change, or remove the trend first (lessons 3.4 and 4.5).');
  }

  if (a.latency === 'tight') {
    notes.push('A tight latency or on-device budget favours linear models or small boosted models with few, shallow trees; avoid k-NN and large ensembles.');
  } else if (a.latency === 'batch') {
    notes.push('Batch scoring removes the latency limit, so a bigger model or an ensemble is affordable if it earns its keep.');
  }
  return { ladder, notes };
}
