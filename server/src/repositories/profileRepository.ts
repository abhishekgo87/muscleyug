import { supabase } from '../config/supabaseClient';
import { Profile } from '../types/database.types';
import { throwIfError } from './repositoryError';

export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase.from('profiles').select('*').eq('user_id', userId).limit(1);
  throwIfError(error);
  const row = data?.[0];
  if (!row) return null;
  return {
    goal: row.goal,
    daysPerWeek: row.days_per_week,
    language: row.language,
    membership: row.membership
  };
};

export const saveProfile = async (userId: string, profile: Profile): Promise<void> => {
  const { error } = await supabase.from('profiles').upsert(
    {
      user_id: userId,
      goal: profile.goal,
      days_per_week: profile.daysPerWeek,
      language: profile.language,
      membership: profile.membership,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id' }
  );
  throwIfError(error);
};
