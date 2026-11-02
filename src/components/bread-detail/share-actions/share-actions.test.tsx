import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import { ShareActions } from '@/components/bread-detail/share-actions';
import { useFeedback } from '@/lib/feedback';
import { makeBread } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

type ImageProps = { onLoad?: () => void };

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock('expo-file-system', () => ({
  File: class {
    uri: string;
    exists = false;
    constructor(dirOrUri: string, name?: string) {
      this.uri = name ? `${dirOrUri}/${name}` : dirOrUri;
    }
    delete() {}
    write = jest.fn(async () => undefined);
  },
  Paths: { cache: 'file:///cache' },
}));
jest.mock('expo-media-library', () => ({}));
jest.mock('expo-image', () => {
  const { useEffect } = require('react');
  const Image = ({ onLoad }: ImageProps) => {
    useEffect(() => onLoad?.(), [onLoad]);

    return null;
  };

  return { Image };
});

const bread = makeBread({ title: 'Chleb wiejski' });

beforeEach(() => {
  jest.clearAllMocks();
  useFeedback.setState({ toasts: [], dialog: null });
});

describe('ShareActions on a phone', () => {
  it('shares one picture that has the title on it', async () => {
    await renderWithProviders(<ShareActions bread={bread} photoUrl="https://x/photo.jpg" />);
    await fireEvent.press(screen.getByLabelText('Udostępnij'));

    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalled());
    expect(captureRef).toHaveBeenCalledTimes(1);
    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      'file:///cache/chleb-wiejski-2026-10-30.jpg',
      expect.objectContaining({ mimeType: 'image/jpeg', dialogTitle: 'Chleb wiejski' }),
    );
  });

  it('puts the title on the picture that is captured', async () => {
    await renderWithProviders(<ShareActions bread={bread} photoUrl="https://x/photo.jpg" />);
    (captureRef as jest.Mock).mockImplementationOnce(async () => {
      expect(screen.getByText('Chleb wiejski')).toBeTruthy();

      return 'cG9zdGVy';
    });
    await fireEvent.press(screen.getByLabelText('Udostępnij'));
    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalled());
  });

  it('removes the picture from the screen once it has been captured', async () => {
    await renderWithProviders(<ShareActions bread={bread} photoUrl="https://x/photo.jpg" />);
    await fireEvent.press(screen.getByLabelText('Udostępnij'));
    await waitFor(() => expect(Sharing.shareAsync).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByText('Chleb wiejski')).toBeNull());
  });

  it('asks for a photo first when the bread has none', async () => {
    await renderWithProviders(<ShareActions bread={bread} photoUrl={undefined} />);
    await fireEvent.press(screen.getByLabelText('Udostępnij'));
    expect(captureRef).not.toHaveBeenCalled();
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
    expect(useFeedback.getState().toasts[0]?.title).toBe('Najpierw dodaj zdjęcie');
  });
});
