import { createClient } from '@supabase/supabase-js';

import { TITLE_PREFIX } from './breads';

/** Deletes every bread whose title starts with the test prefix, together with its photos. */
export const deleteTestBreads = async (email: string, password: string) => {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY are missing');

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;

  const { data: breads, error } = await supabase
    .from('breads')
    .select('id, bread_photos(path)')
    .like('title', `${TITLE_PREFIX} %`);
  if (error) throw error;

  const paths = (breads ?? []).flatMap((b) => (b.bread_photos as { path: string }[]).map((p) => p.path));
  if (paths.length > 0) await supabase.storage.from('bread-photos').remove(paths);
  if ((breads ?? []).length > 0) {
    await supabase.from('breads').delete().in('id', breads!.map((b) => b.id));
  }
  await supabase.auth.signOut();
};
