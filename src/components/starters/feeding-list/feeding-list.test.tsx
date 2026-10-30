import { screen } from '@testing-library/react-native';

import { FeedingList } from '@/components/starters/feeding-list';
import { renderWithProviders } from '@/test/render';

const feeding = (id: string, fed_at: string, flour: number) => ({
  id,
  starter_id: 's',
  fed_at,
  starter_g: 20,
  flour_g: flour,
  water_g: flour,
  note: null,
});

describe('FeedingList', () => {
  it('says when nothing was logged', async () => {
    await renderWithProviders(<FeedingList feedings={[]} />);

    expect(screen.getByText('Brak zapisanych karmień.')).toBeTruthy();
  });

  it('lists feedings with the newest first', async () => {
    await renderWithProviders(
      <FeedingList
        feedings={[
          feeding('old', '2026-10-01T08:00:00Z', 20),
          feeding('new', '2026-10-02T08:00:00Z', 40),
        ]}
      />,
    );
    const lines = screen.getAllByText(/g zakwasu/).map((n) => n.props.children);

    expect(lines[0]).toContain('40 g mąki');
    expect(lines[1]).toContain('20 g mąki');
  });
});
