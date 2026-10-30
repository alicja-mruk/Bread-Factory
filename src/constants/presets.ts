/** Typical values offered as one-tap suggestions under the form fields. */
export const NUMBER_PRESETS = {
  hydration: [60, 65, 70, 75, 80],
  preferment: [10, 20, 30],
  doughTemp: [24, 25, 26],
  autolyse: [30, 60],
  bulkHours: [3, 4, 6, 8],
  bulkTemp: [22, 24, 26],
  folds: [2, 3, 4],
  proofHours: [1, 2, 12, 16],
  oven: [200, 220, 240, 250],
  bakeMinutes: [25, 35, 45, 60],
  internalTemp: [94, 96, 98],
  doughWeight: [500, 750, 1000],
} as const;

export const FLOUR_PRESETS = ['w650', 'w750', 'r720', 'r2000', 'wwhole', 'spelt'] as const;
export const STARTER_PRESETS = ['wheat', 'rye', 'poolish', 'biga', 'fresh', 'dry'] as const;
export const PROCESS_PRESETS = ['autolyse', 'folds', 'shape', 'basket', 'cold', 'score'] as const;
