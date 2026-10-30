import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Crypto from 'expo-crypto';

import { t } from '@/i18n';
import { PHOTO_BUCKET, supabase } from '@/lib/supabase';
import type { Bread, BreadInput, Photo } from '@/lib/types';

const SIGNED_URL_TTL = 60 * 60; // seconds
const MAX_PHOTO_WIDTH = 1600;

type PhotoRow = Omit<Photo, 'url'>;
type BreadRow = Omit<Bread, 'photos'> & { photos: PhotoRow[] | null };

const withSignedUrls = async (rows: BreadRow[]): Promise<Bread[]> => {
  const paths = rows.flatMap((r) => (r.photos ?? []).map((p) => p.path));
  const urls = new Map<string, string>();

  if (paths.length > 0) {
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, SIGNED_URL_TTL);
    if (error) throw error;
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
    }
  }

  return rows.map((row) => ({
    ...row,
    ingredients: row.ingredients ?? [],
    photos: (row.photos ?? [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((p) => ({ ...p, url: urls.get(p.path) ?? '' })),
  }));
};

export const listBreads = async (): Promise<Bread[]> => {
  const { data, error } = await supabase
    .from('breads')
    .select('*, photos:bread_photos(*)')
    .order('baked_on', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return withSignedUrls((data ?? []) as BreadRow[]);
};

export const getBread = async (id: string): Promise<Bread | null> => {
  const { data, error } = await supabase
    .from('breads')
    .select('*, photos:bread_photos(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return (await withSignedUrls([data as BreadRow]))[0];
};

export type NewPhoto = { uri: string };

type SaveArgs = {
  id?: string;
  input: BreadInput;
  /** Photos to keep, in display order (existing ones). */
  keptPhotos: Photo[];
  newPhotos: NewPhoto[];
};

/** Shrinks big camera photos before upload so the free storage lasts much longer. */
const compress = async (uri: string): Promise<ArrayBuffer> => {
  const ref = await ImageManipulator.manipulate(uri).resize({ width: MAX_PHOTO_WIDTH }).renderAsync();
  const result = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  const response = await fetch(result.uri);
  return response.arrayBuffer();
};

export const saveBread = async ({ id, input, keptPhotos, newPhotos }: SaveArgs): Promise<string> => {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error(t('share.notSignedIn'));
  const userId = userData.user.id;

  let breadId = id;
  if (breadId) {
    const { error } = await supabase.from('breads').update(input).eq('id', breadId);
    if (error) throw error;
  } else {
    const { data, error } = await supabase.from('breads').insert(input).select('id').single();
    if (error) throw error;
    breadId = data.id as string;
  }

  // Remove photos the user deleted.
  if (id) {
    const { data: existing, error } = await supabase.from('bread_photos').select('id, path').eq('bread_id', id);
    if (error) throw error;
    const keepIds = new Set(keptPhotos.map((p) => p.id));
    const removed = (existing ?? []).filter((p) => !keepIds.has(p.id));
    if (removed.length > 0) {
      await supabase.from('bread_photos').delete().in('id', removed.map((p) => p.id));
      await supabase.storage.from(PHOTO_BUCKET).remove(removed.map((p) => p.path));
    }
  }

  // Upload new photos.
  const uploaded: { path: string }[] = [];
  for (const photo of newPhotos) {
    const body = await compress(photo.uri);
    const path = `${userId}/${breadId}/${Crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, body, { contentType: 'image/jpeg' });
    if (error) throw error;
    uploaded.push({ path });
  }

  // Store display order: kept photos first, then the new ones.
  for (const [position, photo] of keptPhotos.entries()) {
    await supabase.from('bread_photos').update({ position }).eq('id', photo.id);
  }
  if (uploaded.length > 0) {
    const rows = uploaded.map((u, i) => ({
      bread_id: breadId,
      path: u.path,
      position: keptPhotos.length + i,
    }));
    const { error } = await supabase.from('bread_photos').insert(rows);
    if (error) throw error;
  }

  return breadId!;
};

export const deleteBread = async (bread: Bread): Promise<void> => {
  const paths = bread.photos.map((p) => p.path);
  if (paths.length > 0) await supabase.storage.from(PHOTO_BUCKET).remove(paths);
  const { error } = await supabase.from('breads').delete().eq('id', bread.id);
  if (error) throw error;
};
