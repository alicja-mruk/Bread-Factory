import { t } from '@/i18n';
import { analyzeNutrition } from '@/lib/nutrition';
import type { Bread } from '@/lib/types';

const escapeCsv = (value: string | number | boolean | null | undefined): string => {
  if (value === null || value === undefined) return '';
  const text = String(value);

  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const CSV_COLUMNS: { header: string; value: (b: Bread) => string | number | boolean | null }[] = [
  { header: 'date', value: (b) => b.baked_on },
  { header: 'title', value: (b) => b.title },
  { header: 'type', value: (b) => b.bread_type },
  { header: 'flour', value: (b) => b.flour },
  { header: 'hydration_pct', value: (b) => b.hydration_pct },
  { header: 'preferment_pct', value: (b) => b.preferment_pct },
  { header: 'starter', value: (b) => b.starter },
  { header: 'dough_weight_g', value: (b) => b.dough_weight_g },
  { header: 'loaf_weight_g', value: (b) => b.weight_g },
  { header: 'dough_temp_c', value: (b) => b.dough_temp_c },
  { header: 'autolyse_min', value: (b) => b.autolyse_min },
  { header: 'bulk_hours', value: (b) => b.bulk_hours },
  { header: 'bulk_temp_c', value: (b) => b.bulk_temp_c },
  { header: 'folds', value: (b) => b.folds },
  { header: 'proof_hours', value: (b) => b.proof_hours },
  { header: 'proof_cold', value: (b) => b.proof_cold },
  { header: 'oven_temp_c', value: (b) => b.oven_temp_c },
  { header: 'bake_minutes', value: (b) => b.bake_minutes },
  { header: 'internal_temp_c', value: (b) => b.internal_temp_c },
  {
    header: 'kcal_per_100g',
    value: (b) => analyzeNutrition(b.ingredients, b.weight_g, b.dough_weight_g)?.per100g ?? null,
  },
  { header: 'rating', value: (b) => b.rating },
  { header: 'crumb_rating', value: (b) => b.crumb_rating },
  { header: 'crust_rating', value: (b) => b.crust_rating },
  { header: 'flavor_rating', value: (b) => b.flavor_rating },
  {
    header: 'ingredients',
    value: (b) => b.ingredients.map((i) => `${i.name} ${i.grams ?? ''}`.trim()).join(' | '),
  },
  { header: 'notes', value: (b) => b.notes },
];

export const breadsToCsv = (breads: Bread[]): string =>
  [
    CSV_COLUMNS.map((c) => c.header).join(','),
    ...breads.map((b) => CSV_COLUMNS.map((c) => escapeCsv(c.value(b))).join(',')),
  ].join('\n');

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const recipeCardHtml = (bread: Bread): string => {
  const nutrition = analyzeNutrition(bread.ingredients, bread.weight_g, bread.dough_weight_g);
  const facts: [string, string | number | null][] = [
    [t('edit.hydration'), bread.hydration_pct ? `${bread.hydration_pct} %` : null],
    [t('edit.oven'), bread.oven_temp_c ? `${bread.oven_temp_c} °C` : null],
    [t('edit.bakeTime'), bread.bake_minutes ? `${bread.bake_minutes} min` : null],
    [t('edit.weight'), bread.weight_g ? `${bread.weight_g} g` : null],
    [
      t('nutrition.tileLabel'),
      nutrition ? t('nutrition.kcal', { value: nutrition.per100g }) : null,
    ],
  ];
  const factRows = facts
    .filter(([, value]) => value !== null)
    .map(
      ([label, value]) =>
        `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(String(value))}</td></tr>`,
    )
    .join('');
  const ingredientRows = bread.ingredients
    .map((i) => `<tr><td>${escapeHtml(i.name)}</td><td>${i.grams ? `${i.grams} g` : ''}</td></tr>`)
    .join('');
  const photos = bread.photos.map((p) => `<img src="${escapeHtml(p.url)}" />`).join('');
  const paragraphs = [
    bread.process
      ? `<h2>${escapeHtml(t('detail.process'))}</h2><p>${escapeHtml(bread.process)}</p>`
      : '',
    bread.notes ? `<h2>${escapeHtml(t('detail.notes'))}</h2><p>${escapeHtml(bread.notes)}</p>` : '',
  ].join('');

  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(bread.title)}</title><style>
body{font-family:Georgia,serif;color:#2b2118;margin:32px}
h1{margin:0 0 4px;font-size:30px}h2{margin:24px 0 8px;font-size:18px;color:#b8662b}
.sub{color:#7a6a58;margin-bottom:16px}.photos{display:flex;flex-wrap:wrap;gap:8px}.photos img{flex:1 1 45%;min-width:45%;max-width:100%;height:240px;object-fit:cover;border-radius:12px}
table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #e6dccb}
td:last-child{text-align:right;font-weight:bold}p{white-space:pre-wrap;line-height:1.5}
</style></head><body>
<h1>${escapeHtml(bread.title)}</h1><div class="sub">${escapeHtml(bread.baked_on)}</div>
${photos ? `<div class="photos">${photos}</div>` : ''}
<h2>${escapeHtml(t('section.formula'))}</h2><table>${ingredientRows}</table>
<h2>${escapeHtml(t('detail.overview'))}</h2><table>${factRows}</table>
${paragraphs}
</body></html>`;
};
