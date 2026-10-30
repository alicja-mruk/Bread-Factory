import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { t } from '@/i18n';
import { breadsToCsv, recipeCardHtml } from '@/lib/export';
import type { Bread } from '@/lib/types';

const webDownload = (content: BlobPart, type: string, name: string) => {
  const href = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
};

const shareFile = async (uri: string, mimeType: string, UTI: string) => {
  if (!(await Sharing.isAvailableAsync())) throw new Error(t('share.unavailable'));
  await Sharing.shareAsync(uri, { mimeType, UTI });
};

export const exportCsv = async (breads: Bread[]): Promise<void> => {
  const csv = `﻿${breadsToCsv(breads)}`;

  if (Platform.OS === 'web') {
    webDownload(csv, 'text/csv;charset=utf-8', 'chlebek.csv');

    return;
  }

  const file = new File(Paths.cache, 'chlebek.csv');
  file.create({ overwrite: true });
  file.write(csv);
  await shareFile(file.uri, 'text/csv', 'public.comma-separated-values-text');
};

export const exportRecipeCard = async (bread: Bread, photoUrl?: string): Promise<void> => {
  const html = recipeCardHtml(bread, photoUrl);

  if (Platform.OS === 'web') {
    await Print.printAsync({ html });

    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  await shareFile(uri, 'application/pdf', 'com.adobe.pdf');
};
