import { File, Paths } from 'expo-file-system';
import * as MailComposer from 'expo-mail-composer';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { t, type TranslationKey } from '@/i18n';
import type { Bread } from '@/lib/types';

/** Text that accompanies a shared photo (WhatsApp, Instagram caption, e-mail body ...). */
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

const fileNameFor = (bread: Bread) => {
  const slug = bread.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bread';
  return `${slug}-${bread.baked_on}.jpg`;
};

/** Downloads the photo into the app cache and returns its local file (native only). */
const downloadToCache = async (url: string, name: string): Promise<File> => {
  const target = new File(Paths.cache, name);
  if (target.exists) target.delete();
  return File.downloadFileAsync(url, target);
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

/** Opens the system share sheet (WhatsApp, Instagram, Messages ...). */
export const sharePhoto = async (bread: Bread, photoUrl: string): Promise<void> => {
  const name = fileNameFor(bread);

  if (Platform.OS === 'web') {
    const blob = await fetchBlob(photoUrl);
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
    // Desktop browsers without file sharing: fall back to a download.
    triggerWebDownload(blob, name);
    return;
  }

  if (!(await Sharing.isAvailableAsync())) throw new Error(t('share.unavailable'));
  const file = await downloadToCache(photoUrl, name);
  await Sharing.shareAsync(file.uri, { mimeType: 'image/jpeg', dialogTitle: bread.title, UTI: 'public.jpeg' });
};

/** Saves the photo to the device gallery (native) or downloads it (web). */
export const savePhoto = async (bread: Bread, photoUrl: string): Promise<'gallery' | 'download'> => {
  const name = fileNameFor(bread);

  if (Platform.OS === 'web') {
    triggerWebDownload(await fetchBlob(photoUrl), name);
    return 'download';
  }

  const permission = await requestPermissionsAsync(true);
  if (!permission.granted) throw new Error(t('share.permissionDenied'));
  const file = await downloadToCache(photoUrl, name);
  await Asset.create(file.uri);
  return 'gallery';
};

/** Composes an e-mail with the photo attached. On web, mail clients cannot get attachments, so the photo is downloaded as well. */
export const emailPhoto = async (bread: Bread, photoUrl: string): Promise<void> => {
  const subject = bread.title;
  const body = buildCaption(bread);

  if (Platform.OS === 'web') {
    triggerWebDownload(await fetchBlob(photoUrl), fileNameFor(bread));
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return;
  }

  if (!(await MailComposer.isAvailableAsync())) throw new Error(t('share.noMail'));
  const file = await downloadToCache(photoUrl, fileNameFor(bread));
  await MailComposer.composeAsync({ subject, body, attachments: [file.uri] });
};
