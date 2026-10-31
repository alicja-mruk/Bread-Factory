import { createClient } from '@supabase/supabase-js';

import { parseBreadsJson } from '@/lib/backup';

import { TITLE_PREFIX } from './breads';

const flour = (grams: number) => [
  { name: 'Mąka', grams, kind: 'flour' },
  { name: 'Woda', grams: Math.round(grams * 0.78), kind: 'water' },
  { name: 'Sól', grams: Math.round(grams * 0.02), kind: 'salt' },
];

const today = new Date().toISOString().slice(0, 10);

export const SEED = {
  steamA: `${TITLE_PREFIX} Parowy A`,
  steamB: `${TITLE_PREFIX} Parowy B`,
  dryA: `${TITLE_PREFIX} Suchy A`,
  dryB: `${TITLE_PREFIX} Suchy B`,
};

const RAW = [
  { title: SEED.steamA, steam: true, rating: 5, hydration_pct: 78, ingredients: flour(500) },
  { title: SEED.steamB, steam: true, rating: 5, hydration_pct: 77, ingredients: flour(250) },
  { title: SEED.dryA, steam: false, rating: 3, hydration_pct: 65, ingredients: flour(400) },
  { title: SEED.dryB, steam: false, rating: 3, hydration_pct: 66, ingredients: flour(300) },
].map((bread) => ({
  ...bread,
  baked_on: today,
  autolyse_min: 30,
  bulk_hours: 4,
  bake_minutes: 45,
  oven_temp_c: 240,
  tags: ['e2e'],
}));

export const seedBreads = async (email: string, password: string): Promise<void> => {
  const supabase = createClient(
    process.env.EXPO_PUBLIC_SUPABASE_URL!,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;

  const parsed = parseBreadsJson(JSON.stringify(RAW));
  const { error } = await supabase.from('breads').insert(parsed!.breads);
  if (error) throw error;
  await supabase.auth.signOut();
};

export const plannerStart = '12:45';
