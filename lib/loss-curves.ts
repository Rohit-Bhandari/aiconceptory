// Cases for the lesson 5.7 widget: real loss curves from deliberately broken runs, and what each one means.
import { CURVES, type Curves } from '@/lib/loss-curves-data';

export type Diagnosis =
  | 'healthy'
  | 'lr-high'
  | 'lr-low'
  | 'no-zero-grad'
  | 'bad-labels'
  | 'double-softmax'
  | 'overfitting'
  | 'leakage'
  | 'no-normalisation';

export const DIAGNOSES: { id: Diagnosis; label: string }[] = [
  { id: 'healthy', label: 'Nothing is wrong: keep training' },
  { id: 'lr-high', label: 'Learning rate too high' },
  { id: 'lr-low', label: 'Learning rate too low' },
  { id: 'no-zero-grad', label: 'Gradients are never reset (no zero_grad)' },
  { id: 'bad-labels', label: 'Labels do not match the inputs' },
  { id: 'double-softmax', label: 'Softmax applied before CrossEntropyLoss' },
  { id: 'overfitting', label: 'Overfitting' },
  { id: 'leakage', label: 'Validation data overlaps the training data' },
  { id: 'no-normalisation', label: 'Inputs not normalised' },
];

export interface Case {
  id: string;
  curves: Curves;
  answer: Diagnosis;
  /** What to notice in the curves. */
  clue: string;
  /** How to confirm and fix it. */
  fix: string;
}

export const CASES: Case[] = [
  {
    id: 'softmax',
    curves: CURVES.softmax,
    answer: 'double-softmax',
    clue: 'Accuracy climbs to 84%, yet the loss is stuck near 1.6 and can never go much lower. CrossEntropyLoss applies its own softmax, so feeding it probabilities squashes the "logits" into [0, 1]: even a perfect prediction scores about −log(e / (e + 9)) ≈ 1.46, and the gradients are tiny.',
    fix: 'Pass raw logits to nn.CrossEntropyLoss (or use log_softmax with NLLLoss). Check that a confident correct prediction can reach a loss near 0.',
  },
  {
    id: 'healthy',
    curves: CURVES.healthy_drop,
    answer: 'healthy',
    clue: 'Training loss falls smoothly; validation loss falls, then levels off around 0.44 with accuracy near 85%. The training loss sits a little below the validation loss, and with dropout on it is measured on a handicapped network, so the gap is small.',
    fix: 'Nothing to fix. Keep the checkpoint with the best validation loss, and stop when it stops improving.',
  },
  {
    id: 'lr-nan',
    curves: CURVES.lr_high,
    answer: 'lr-high',
    clue: 'The loss is NaN from the first epoch and accuracy is 10%, pure guessing. SGD with momentum at a learning rate of 0.5 took a step so large that the weights overflowed and the network never recovered.',
    fix: 'Lower the learning rate (a range test finds a safe one), add warm-up, and clip gradients. Make the training loop stop as soon as the loss is not finite.',
  },
  {
    id: 'shuffled',
    curves: CURVES.shuffled,
    answer: 'bad-labels',
    clue: 'Training loss creeps down very slowly from 2.3 while validation loss rises above 2.3 and accuracy stays near chance (13%). The network can only memorise the training set, because the labels were shuffled and no longer belong to their images.',
    fix: 'Look at a few training examples next to their labels. Check the code that pairs inputs with targets (shuffling one array but not the other, wrong column, off-by-one in a join).',
  },
  {
    id: 'lr-low',
    curves: CURVES.lr_low,
    answer: 'lr-low',
    clue: 'Both losses fall steadily but very slowly, and after 15 epochs accuracy is only around 64%. Nothing is broken; the steps are just too small (plain SGD at 0.001).',
    fix: 'Raise the learning rate on a log scale (×3 or ×10 at a time), or use momentum or Adam. A range test finds the right range in a few hundred steps.',
  },
  {
    id: 'overfit',
    curves: CURVES.overfit,
    answer: 'overfitting',
    clue: 'Training loss falls almost to zero (0.003), but validation loss bottoms out at 0.52 around epoch 8 and then climbs to 0.88 while accuracy stays flat at about 81%. With only 1,000 training images, the network memorises them and grows ever more confident about its mistakes.',
    fix: 'Stop at the best validation epoch, then add data or augmentation, weight decay or dropout, or use a smaller model.',
  },
  {
    id: 'no-zero-grad',
    curves: CURVES.no_zero_grad,
    answer: 'no-zero-grad',
    clue: 'The loss grows epoch after epoch, from about 5 to over 500, and accuracy is at chance. Without optimizer.zero_grad(), every step adds the new gradient to all the old ones, so the steps keep growing.',
    fix: 'Call optimizer.zero_grad() once per optimiser step (before backward). If you accumulate gradients on purpose, zero them after each optimiser step and divide the loss by the number of micro-batches.',
  },
  {
    id: 'leak',
    curves: CURVES.leak,
    answer: 'leakage',
    clue: 'Validation loss falls in step with the training loss and accuracy reaches 94%, far above the 84% the same model gets on genuinely new images. The "validation" images were taken from the training set.',
    fix: 'Split before any processing, deduplicate across splits (hash the inputs), and split by user, time or source when examples are related.',
  },
  {
    id: 'raw',
    curves: CURVES.raw,
    answer: 'no-normalisation',
    clue: 'The first epoch\'s loss is about 13,000, then the loss sits at exactly 2.303 (ln 10) with 10% accuracy. Raw pixel values up to 255 made the first activations and gradients enormous; the first updates pushed every ReLU into the dead zone, and the output no longer depends on the input.',
    fix: 'Scale the inputs (divide by 255, then standardise with the training set\'s mean and standard deviation). Check the input statistics of one batch before training.',
  },
  {
    id: 'lr-adam',
    curves: CURVES.lr_high2,
    answer: 'lr-high',
    clue: 'The first epoch\'s loss is 5.7, far above ln 10 = 2.3, then both losses bounce between about 1.2 and 2.1 and accuracy wanders between 32% and 51%. Adam at 0.05 is fifty times its usual learning rate: the steps overshoot and never settle.',
    fix: 'Lower the learning rate (Adam is usually fine around 1e-3 to 3e-4), and add warm-up and a decaying schedule.',
  },
];

/** Returns whether the answer is right, and the correct diagnosis's label. */
export function check(c: Case, guess: Diagnosis) {
  return { correct: guess === c.answer, answerLabel: DIAGNOSES.find((d) => d.id === c.answer)!.label };
}
