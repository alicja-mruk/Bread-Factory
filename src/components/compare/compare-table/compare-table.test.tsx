import { screen } from '@testing-library/react-native';

import { CompareTable } from '@/components/compare/compare-table';
import { makeBread } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

const a = makeBread({ id: 'a', title: 'Wiejski' });
const b = makeBread({ id: 'b', title: 'Żytni' });

const rows = [
  { key: 'hydration', label: 'Nawodnienie', a: '70 %', b: '75 %', differs: true },
  { key: 'oven', label: 'Piekarnik', a: '240 °C', b: null, differs: true },
  { key: 'folds', label: 'Liczba złożeń', a: '3', b: '3', differs: false },
];

describe('CompareTable', () => {
  it('shows both titles and every value', async () => {
    await renderWithProviders(<CompareTable a={a} b={b} rows={rows} />);

    expect(screen.getByText('Wiejski')).toBeTruthy();
    expect(screen.getByText('Żytni')).toBeTruthy();
    expect(screen.getByText('70 %')).toBeTruthy();
    expect(screen.getByText('75 %')).toBeTruthy();
    expect(screen.getByText('240 °C')).toBeTruthy();
  });

  it('shows a dash for a missing value', async () => {
    await renderWithProviders(<CompareTable a={a} b={b} rows={rows} />);

    expect(screen.getByText('—')).toBeTruthy();
  });
});
