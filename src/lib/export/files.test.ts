import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { exportRecipeCard } from '@/lib/export/files';
import { makeBread } from '@/test/fixtures';

const written: string[] = [];

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
jest.mock('expo-document-picker', () => ({}));
jest.mock('expo-media-library', () => ({}));
jest.mock('expo-file-system', () => ({
  File: class {
    uri: string;
    exists = false;
    constructor(dirOrUri: string, name?: string) {
      this.uri = name ? `${dirOrUri}/${name}` : dirOrUri;
    }
    delete() {}
    async write(content: string, options: { encoding: string }) {
      written.push(`${this.uri} ${options.encoding} ${content}`);
    }
  },
  Paths: { cache: 'file:///cache' },
}));

describe('exportRecipeCard on a phone', () => {
  it('writes the PDF into the app cache, named after the bread, and shares it', async () => {
    (Print.printToFileAsync as jest.Mock).mockResolvedValueOnce({ uri: '', base64: 'JVBERi0=' });
    await exportRecipeCard(makeBread({ title: 'Chleb wiejski', baked_on: '2026-10-30' }));

    expect(written).toEqual(['file:///cache/chleb-wiejski-2026-10-30.pdf base64 JVBERi0=']);
    expect(Sharing.shareAsync).toHaveBeenCalledWith(
      'file:///cache/chleb-wiejski-2026-10-30.pdf',
      expect.objectContaining({ mimeType: 'application/pdf' }),
    );
  });
});
