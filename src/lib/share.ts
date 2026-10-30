import { File, Paths } from 'expo-file-system';
import * as MailComposer from 'expo-mail-composer';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { Bread } from '@/lib/types';

/** Text that accompanies a shared photo (WhatsApp, Instagram caption, e-mail body ...). */
export function buildCaption(bread: Bread): string {
  const lines = [`🍞 ${bread.title}`];
  const facts: string[] = [];
  if (bread.flour) facts.push(`Flour: ${bread.flour}`);
  if (bread.weight_g) facts.push(`Weight: ${bread.weight_g} g`);
  if (bread.hydration_pct) facts.push(`Hydration: ${bread.hydration_pct}%`);
  if (bread.oven_temp_c && bread.bake_minutes) facts.push(`Baked ${bread.bake_minutes} min at ${bread.oven_temp_c} °C`);
  lines.push(...facts);
  if (bread.ingredients.length > 0) {
    lines.push('', 'Ingredients:');
    for (const i of bread.ingredients) lines.push(`• ${i.name}${i.grams ? ` – ${i.grams} g` : ''}`);
  }
  if (bread.notes) lines.push('', bread.notes);
  return lines.join('\n');
}

function fileNameFor(bread: Bread) {
  const slug = bread.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bread';
  return `${slug}-${bread.baked_on}.jpg`;
}

/** Downloads the photo into the app cache and returns its local file (native only). */
async function downloadToCache(url: string, name: string): Promise<File> {
  const target = new File(Paths.cache, name);
  if (target.exists) target.delete();
  return File.downloadFileAsync(url, target);
}

function triggerWebDownload(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

async function fetchBlob(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Could not download the photo');
  return res.blob();
}

/** Opens the system share sheet (WhatsApp, Instagram, Messages ...). */
export async function sharePhoto(bread: Bread, photoUrl: string): Promise<void> {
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

  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device');
  const file = await downloadToCache(photoUrl, name);
  await Sharing.shareAsync(file.uri, { mimeType: 'image/jpeg', dialogTitle: bread.title, UTI: 'public.jpeg' });
}

/** Saves the photo to the device gallery (native) or downloads it (web). */
export async function savePhoto(bread: Bread, photoUrl: string): Promise<'gallery' | 'download'> {
  const name = fileNameFor(bread);

  if (Platform.OS === 'web') {
    triggerWebDownload(await fetchBlob(photoUrl), name);
    return 'download';
  }

  const permission = await requestPermissionsAsync(true);
  if (!permission.granted) throw new Error('Permission to save photos was denied');
  const file = await downloadToCache(photoUrl, name);
  await Asset.create(file.uri);
  return 'gallery';
}

/** Composes an e-mail with the photo attached. On web, mail clients cannot get attachments, so the photo is downloaded as well. */
export async function emailPhoto(bread: Bread, photoUrl: string): Promise<void> {
  const subject = `🍞 ${bread.title}`;
  const body = buildCaption(bread);

  if (Platform.OS === 'web') {
    triggerWebDownload(await fetchBlob(photoUrl), fileNameFor(bread));
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return;
  }

  if (!(await MailComposer.isAvailableAsync())) throw new Error('No mail app is set up on this device');
  const file = await downloadToCache(photoUrl, fileNameFor(bread));
  await MailComposer.composeAsync({ subject, body, attachments: [file.uri] });
}
