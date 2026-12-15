// Convolution maths for the ConvExplorer widget (lesson 6.1).
// conv2d is cross-correlation, as in PyTorch's F.conv2d: the kernel is not flipped.

export type Grid = number[][];

export function outputSize(n: number, k: number, stride: number, pad: number): number {
  return Math.floor((n + 2 * pad - k) / stride) + 1;
}

export function conv2d(img: Grid, kernel: Grid, stride: number, pad: number): Grid {
  const n = img.length;
  const k = kernel.length;
  const size = outputSize(n, k, stride, pad);
  const out: Grid = [];
  for (let i = 0; i < size; i++) {
    const row: number[] = [];
    for (let j = 0; j < size; j++) {
      let s = 0;
      for (let a = 0; a < k; a++) {
        const r = i * stride - pad + a;
        if (r < 0 || r >= n) continue;
        for (let b = 0; b < k; b++) {
          const c = j * stride - pad + b;
          if (c < 0 || c >= n) continue;
          s += img[r][c] * kernel[a][b];
        }
      }
      row.push(s);
    }
    out.push(row);
  }
  return out;
}

export function relu(g: Grid): Grid {
  return g.map((r) => r.map((v) => Math.max(0, v)));
}

/** 2 x 2 max pooling with stride 2 (an odd last row or column is dropped, as in PyTorch). */
export function maxPool2(g: Grid): Grid {
  const h = Math.floor(g.length / 2);
  const w = Math.floor((g[0]?.length ?? 0) / 2);
  const out: Grid = [];
  for (let i = 0; i < h; i++) {
    const row: number[] = [];
    for (let j = 0; j < w; j++) {
      row.push(Math.max(g[2 * i][2 * j], g[2 * i][2 * j + 1], g[2 * i + 1][2 * j], g[2 * i + 1][2 * j + 1]));
    }
    out.push(row);
  }
  return out;
}

/** Pixel values 0-255 to 0-1. */
export function toUnit(img: Grid): Grid {
  return img.map((r) => r.map((v) => v / 255));
}

/** The input pixels (top-left corner and size, clipped to the image) that one output cell sees. */
export function patchWindow(i: number, j: number, n: number, k: number, stride: number, pad: number) {
  const r0 = i * stride - pad;
  const c0 = j * stride - pad;
  return {
    r0: Math.max(0, r0),
    c0: Math.max(0, c0),
    r1: Math.min(n - 1, r0 + k - 1),
    c1: Math.min(n - 1, c0 + k - 1),
  };
}

export interface Layer {
  kind: 'conv' | 'pool';
  k: number;
  s: number;
}

export interface RfStep {
  layer: Layer;
  rf: number;
  jump: number;
}

/** Receptive field after each layer: r = r_prev + (k - 1) * j_prev, j = j_prev * s. */
export function receptiveField(layers: Layer[]): RfStep[] {
  let rf = 1;
  let jump = 1;
  return layers.map((layer) => {
    rf += (layer.k - 1) * jump;
    jump *= layer.s;
    return { layer, rf, jump };
  });
}

const c = (k: number, s = 1): Layer => ({ kind: 'conv', k, s });
const p = (k: number, s: number): Layer => ({ kind: 'pool', k, s });

export const RF_PRESETS: { id: string; label: string; layers: Layer[] }[] = [
  { id: 'three3', label: 'Three 3 × 3 convolutions', layers: [c(3), c(3), c(3)] },
  { id: 'one7', label: 'One 7 × 7 convolution', layers: [c(7)] },
  { id: 'small_cnn', label: "This lesson's small CNN", layers: [c(5), p(2, 2), c(3), p(2, 2)] },
  { id: 'vgg_block', label: 'Two VGG-style blocks', layers: [c(3), c(3), p(2, 2), c(3), c(3), p(2, 2)] },
  {
    id: 'resnet18',
    label: 'ResNet-18 (all 17 convolutions)',
    layers: [
      c(7, 2), p(3, 2),
      c(3), c(3), c(3), c(3),
      c(3, 2), c(3), c(3), c(3),
      c(3, 2), c(3), c(3), c(3),
      c(3, 2), c(3), c(3), c(3),
    ],
  },
];
