import * as Crypto from 'expo-crypto';

import { t } from '@/i18n';
import { PHOTO_BUCKET, supabase } from '@/lib/supabase';
import type { Bread, BreadInput, Photo, PhotoKind } from '@/lib/types';

const SIGNED_URL_TTL = 60 * 60;
const MAX_PHOTO_WIDTH = 1600;

type PhotoRow = Omit<Photo, 'url'>;
type BreadRow = Omit<Bread, 'photos'> & { photos: PhotoRow[] | null };

const withSignedUrls = async (rows: BreadRow[]): Promise<Bread[]> => {
  const paths = rows.flatMap((r) => (r.photos ?? []).map((p) => p.path));
  const urls = new Map<string, string>();

  if (paths.length > 0) {
    const { data, error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .createSignedUrls(paths, SIGNED_URL_TTL);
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

const currentUserId = async (): Promise<string> => {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error(t('share.notSignedIn'));

  return id;
};

export const listBreads = async (): Promise<Bread[]> => {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('breads')
    .select('*, photos:bread_photos(*)')
    .eq('user_id', userId)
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

export const setFavorite = async (id: string, favorite: boolean): Promise<void> => {
  const { error } = await supabase.from('breads').update({ favorite }).eq('id', id);
  if (error) throw error;
};

const listOthers = async (sharedOnly: boolean): Promise<Bread[]> => {
  const userId = await currentUserId();
  const query = supabase
    .from('breads')
    .select('*, photos:bread_photos(*)')
    .neq('user_id', userId)
    .order('created_at', { ascending: false });
  const { data, error } = await (sharedOnly ? query.eq('shared', true) : query);
  if (error) throw error;
  const rows = (data ?? []) as BreadRow[];
  const authorIds = [...new Set(rows.map((r) => r.user_id))];
  const names = new Map<string, string>();
  if (authorIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, display_name')
      .in('id', authorIds);
    for (const profile of profiles ?? []) names.set(profile.id, profile.display_name);
  }

  return (await withSignedUrls(rows)).map((bread) => ({
    ...bread,
    author: names.get(bread.user_id) || null,
  }));
};

export const listShared = (): Promise<Bread[]> => listOthers(true);

export const listAllOthers = (): Promise<Bread[]> => listOthers(false);

export const fetchIsAdmin = async (): Promise<boolean> => {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', userId)
    .maybeSingle();
  if (error) return false;

  return data?.is_admin === true;
};

export type NewPhoto = { uri: string; kind: PhotoKind | null };

type SaveArgs = {
  id?: string;
  input: BreadInput;
  keptPhotos: Photo[];
  newPhotos: NewPhoto[];
};

const compress = async (uri: string): Promise<ArrayBuffer> => {
  const { ImageManipulator, SaveFormat } = await import('expo-image-manipulator');
  const ref = await ImageManipulator.manipulate(uri)
    .resize({ width: MAX_PHOTO_WIDTH })
    .renderAsync();
  const result = await ref.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  const response = await fetch(result.uri);

  return response.arrayBuffer();
};

export const saveBread = async ({
  id,
  input,
  keptPhotos,
  newPhotos,
}: SaveArgs): Promise<string> => {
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

  if (id) {
    const { data: existing, error } = await supabase
      .from('bread_photos')
      .select('id, path')
      .eq('bread_id', id);
    if (error) throw error;
    const keepIds = new Set(keptPhotos.map((p) => p.id));
    const removed = (existing ?? []).filter((p) => !keepIds.has(p.id));
    if (removed.length > 0) {
      await supabase
        .from('bread_photos')
        .delete()
        .in(
          'id',
          removed.map((p) => p.id),
        );
      await supabase.storage.from(PHOTO_BUCKET).remove(removed.map((p) => p.path));
    }
  }

  const uploaded: { path: string; kind: PhotoKind | null }[] = [];
  for (const photo of newPhotos) {
    const body = await compress(photo.uri);
    const path = `${userId}/${breadId}/${Crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(path, body, { contentType: 'image/jpeg' });
    if (error) throw error;
    uploaded.push({ path, kind: photo.kind });
  }

  for (const [position, photo] of keptPhotos.entries()) {
    await supabase.from('bread_photos').update({ position, kind: photo.kind }).eq('id', photo.id);
  }
  if (uploaded.length > 0) {
    const rows = uploaded.map((u, i) => ({
      bread_id: breadId,
      path: u.path,
      kind: u.kind,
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
