import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { t } from '@/i18n';
import { breadsToJson } from '@/lib/backup';
import { breadsToCsv, recipeCardHtml } from '@/lib/export';
import { fileNameFor, writeBase64ToCache } from '@/lib/share';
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

const printInFrame = (html: string, title: string): Promise<void> =>
  new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    frame.onload = () => {
      const view = frame.contentWindow;
      if (!view) return resolve();
      setTimeout(() => {
        const previousTitle = document.title;
        document.title = title;
        view.focus();
        view.print();
        document.title = previousTitle;
        resolve();
        setTimeout(() => frame.remove(), 60_000);
      }, 400);
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });

const printHtmlOnWeb = (html: string, title: string): Promise<void> => {
  if (!window.matchMedia('(pointer: coarse)').matches) return printInFrame(html, title);
  const view = window.open('', '_blank');
  if (!view) return printInFrame(html, title);
  view.document.open();
  view.document.write(html);
  view.document.close();
  view.document.title = title;
  view.addEventListener('load', () => setTimeout(() => view.print(), 300));

  return Promise.resolve();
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
  await file.write(csv);
  await shareFile(file.uri, 'text/csv', 'public.comma-separated-values-text');
};

export const exportRecipeCard = async (bread: Bread): Promise<void> => {
  const html = recipeCardHtml(bread);

  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html, bread.title);

    return;
  }

  const { base64 } = await Print.printToFileAsync({ html, base64: true });
  if (!base64) throw new Error(t('share.downloadFailed'));
  const file = await writeBase64ToCache(base64, fileNameFor(bread, 'pdf'));
  await shareFile(file.uri, 'application/pdf', 'com.adobe.pdf');
};

export const exportJson = async (breads: Bread[]): Promise<void> => {
  const json = breadsToJson(breads);

  if (Platform.OS === 'web') {
    webDownload(json, 'application/json', 'chlebek.json');

    return;
  }

  const file = new File(Paths.cache, 'chlebek.json');
  file.create({ overwrite: true });
  await file.write(json);
  await shareFile(file.uri, 'application/json', 'public.json');
};

export const pickJsonText = async (): Promise<string | null> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain'],
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.file) return asset.file.text();

  return new File(asset.uri).text();
};
