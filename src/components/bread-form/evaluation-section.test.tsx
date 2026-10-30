import { screen } from '@testing-library/react-native';

import { EvaluationSection } from '@/components/bread-form/evaluation-section';
import { createEmptyForm } from '@/lib/bread-form';
import { renderWithProviders } from '@/test/render';

describe('EvaluationSection', () => {
  it('tells the baker that ratings can be changed later', async () => {
    await renderWithProviders(<EvaluationSection form={createEmptyForm()} set={() => {}} />);
    expect(screen.getByText(/Oceny możesz dodać lub zmienić później/)).toBeTruthy();
    expect(screen.getByText(/Oceniaj dopiero po całkowitym ostygnięciu/)).toBeTruthy();
  });
});
