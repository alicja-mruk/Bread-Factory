import { supabase } from '@/lib/supabase';
import type { Feeding, FeedingInput, Starter, StarterInput } from '@/lib/types';

type StarterRow = Omit<Starter, 'feedings'> & { feedings: Feeding[] | null };

const toStarter = (row: StarterRow): Starter => ({ ...row, feedings: row.feedings ?? [] });

export const listStarters = async (): Promise<Starter[]> => {
  const { data, error } = await supabase
    .from('starters')
    .select('*, feedings:starter_feedings(*)')
    .eq('archived', false)
    .order('created_at', { ascending: true });
  if (error) throw error;

  return ((data ?? []) as StarterRow[]).map(toStarter);
};

export const getStarter = async (id: string): Promise<Starter | null> => {
  const { data, error } = await supabase
    .from('starters')
    .select('*, feedings:starter_feedings(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;

  return data ? toStarter(data as StarterRow) : null;
};

export const createStarter = async (input: StarterInput): Promise<string> => {
  const { data, error } = await supabase.from('starters').insert(input).select('id').single();
  if (error) throw error;

  return data.id as string;
};

export const archiveStarter = async (id: string): Promise<void> => {
  const { error } = await supabase.from('starters').update({ archived: true }).eq('id', id);
  if (error) throw error;
};

export const addFeeding = async (starterId: string, input: FeedingInput): Promise<void> => {
  const { error } = await supabase
    .from('starter_feedings')
    .insert({ starter_id: starterId, ...input });
  if (error) throw error;
};
