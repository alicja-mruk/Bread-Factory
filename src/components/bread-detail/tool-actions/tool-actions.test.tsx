import { fireEvent, screen } from '@testing-library/react-native';

import { ToolActions } from '@/components/bread-detail/tool-actions';
import { renderWithProviders } from '@/test/render';

const handlers = () => ({
  onBakeAgain: jest.fn(),
  onTimer: jest.fn(),
  onScale: jest.fn(),
  onPdf: jest.fn(),
});

describe('ToolActions', () => {
  it.each([
    ['Upiecz ponownie', 'onBakeAgain'],
    ['Zegar', 'onTimer'],
    ['Przelicz', 'onScale'],
    ['Karta PDF', 'onPdf'],
  ] as const)('%s calls %s', async (label, handler) => {
    const fns = handlers();
    await renderWithProviders(<ToolActions canScale {...fns} />);
    await fireEvent.press(screen.getByRole('button', { name: label }));

    expect(fns[handler]).toHaveBeenCalledTimes(1);
  });

  it('hides scaling when the bread has no ingredient weights', async () => {
    await renderWithProviders(<ToolActions canScale={false} {...handlers()} />);

    expect(screen.queryByRole('button', { name: 'Przelicz' })).toBeNull();
  });
});
