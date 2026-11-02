import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { currentLocale, t, type TranslationKey } from '@/i18n';
import { formatDate } from '@/lib/format';
import { analyzeNutrition } from '@/lib/nutrition';
import { renderWebPoster, type PosterContent } from '@/lib/share/web-poster';
import type { Bread } from '@/lib/types';

export const buildCaption = (bread: Bread): string => {
  const lines = [bread.title];
  if (bread.bread_type) lines.push(t(`breadType.${bread.bread_type}` as TranslationKey));
  if (bread.flour) lines.push(t('share.flour', { value: bread.flour }));
  if (bread.weight_g) lines.push(t('share.weight', { value: bread.weight_g }));
  if (bread.hydration_pct) lines.push(t('share.hydration', { value: bread.hydration_pct }));
  if (bread.oven_temp_c && bread.bake_minutes) {
    lines.push(t('share.bake', { min: bread.bake_minutes, temp: bread.oven_temp_c }));
  }
  if (bread.ingredients.length > 0) {
    lines.push('', t('share.ingredients'));
    for (const i of bread.ingredients) lines.push(`- ${i.name}${i.grams ? ` – ${i.grams} g` : ''}`);
  }
  if (bread.notes) lines.push('', bread.notes);

  return lines.join('\n');
};

export const posterFacts = (bread: Bread): string[] => {
  const facts: string[] = [];
  if (bread.weight_g) facts.push(`${bread.weight_g} g`);
  const nutrition = analyzeNutrition(bread.ingredients, bread.weight_g, bread.dough_weight_g);
  if (nutrition) facts.push(t('nutrition.kcalPer100g', { value: nutrition.per100g }));

  return facts;
};

export const posterContent = (bread: Bread): PosterContent => ({
  title: bread.title,
  facts: posterFacts(bread).join(' · '),
  date: formatDate(bread.baked_on, currentLocale()),
});

export const fileNameFor = (bread: Bread, extension = 'jpg') => {
  const slug =
    bread.title
      .toLowerCase()
      .replace(/ł/g, 'l')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'bread';

  return `${slug}-${bread.baked_on}.${extension}`;
};

const downloadToCache = async (url: string, name: string): Promise<File> => {
  const target = new File(Paths.cache, name);
  if (target.exists) target.delete();

  return File.downloadFileAsync(url, target);
};

export const writeBase64ToCache = async (base64: string, name: string): Promise<File> => {
  const target = new File(Paths.cache, name);
  if (target.exists) target.delete();
  await target.write(base64, { encoding: 'base64' });

  return target;
};

const triggerWebDownload = (blob: Blob, name: string) => {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
};

const fetchBlob = async (url: string): Promise<Blob> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(t('share.downloadFailed'));

  return res.blob();
};

export const sharePhoto = async (
  bread: Bread,
  photoUrl: string,
  posterBase64?: string,
): Promise<void> => {
  const name = fileNameFor(bread);

  if (Platform.OS === 'web') {
    const photo = await fetchBlob(photoUrl);
    const blob = await renderWebPoster(photo, posterContent(bread)).catch(() => photo);
    const file = new window.File([blob], name, { type: 'image/jpeg' });
    const data = { files: [file], title: bread.title, text: buildCaption(bread) };
    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') throw e;
      }

      return;
    }
    triggerWebDownload(blob, name);

    return;
  }

  if (!(await Sharing.isAvailableAsync())) throw new Error(t('share.unavailable'));
  const file = posterBase64
    ? await writeBase64ToCache(posterBase64, name)
    : await downloadToCache(photoUrl, name);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'image/jpeg',
    dialogTitle: bread.title,
    UTI: 'public.jpeg',
  });
};

export const savePhoto = async (
  bread: Bread,
  photoUrl: string,
): Promise<'gallery' | 'download'> => {
  const name = fileNameFor(bread);

  if (Platform.OS === 'web') {
    const blob = await fetchBlob(photoUrl);
    const file = new window.File([blob], name, { type: blob.type || 'image/jpeg' });
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') throw e;
      }

      return 'download';
    }
    triggerWebDownload(blob, name);

    return 'download';
  }

  const permission = await requestPermissionsAsync(true);
  if (!permission.granted) throw new Error(t('share.permissionDenied'));
  const file = await downloadToCache(photoUrl, name);
  await Asset.create(file.uri);

  return 'gallery';
};
