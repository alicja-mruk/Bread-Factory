import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Section } from '@/components/section';
import { renderWithProviders } from '@/test/render';

describe('Section', () => {
  it('is open by default', async () => {
    await renderWithProviders(
      <Section title="Pieczenie" icon="flame-outline">
        <Text>Piekarnik</Text>
      </Section>,
    );
    expect(screen.getByText('Piekarnik')).toBeTruthy();
  });

  it('can start folded', async () => {
    await renderWithProviders(
      <Section title="Pieczenie" icon="flame-outline" defaultOpen={false}>
        <Text>Piekarnik</Text>
      </Section>,
    );
    expect(screen.queryByText('Piekarnik')).toBeNull();
  });

  it('folds and unfolds when the header is pressed', async () => {
    await renderWithProviders(
      <Section title="Pieczenie" icon="flame-outline">
        <Text>Piekarnik</Text>
      </Section>,
    );
    await fireEvent.press(screen.getByText('Pieczenie'));
    expect(screen.queryByText('Piekarnik')).toBeNull();
    expect(screen.getByRole('button').props.accessibilityState).toEqual({ expanded: false });
    await fireEvent.press(screen.getByText('Pieczenie'));
    expect(screen.getByText('Piekarnik')).toBeTruthy();
  });
});
