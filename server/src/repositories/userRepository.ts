import { supabase } from '../config/supabaseClient';
import { User } from '../types/database.types';
import { throwIfError } from './repositoryError';

export const createUser = async (userRecord: User): Promise<User> => {
  const { error } = await supabase.from('users').insert([userRecord]);
  throwIfError(error);
  return userRecord;
};

const findUserBy = async (column: 'id' | 'email' | 'google_id', value: string): Promise<User | null> => {
  const { data, error } = await supabase.from('users').select('*').eq(column, value).limit(1);
  throwIfError(error);
  return (data?.[0] as User | undefined) ?? null;
};

export const findUserById = (id: string) => findUserBy('id', id);
export const findUserByEmail = (email: string) => findUserBy('email', email);
export const findUserByGoogleId = (googleId: string) => findUserBy('google_id', googleId);

export const linkGoogleAccount = async (id: string, googleId: string, name: string): Promise<void> => {
  // Email signup never proved who owns the address, so its password and name must not survive the link.
  const { error } = await supabase.from('users').update({ google_id: googleId, name, password: null }).eq('id', id);
  throwIfError(error);
};

export const deleteUser = async (id: string): Promise<void> => {
  const { error } = await supabase.from('users').delete().eq('id', id);
  throwIfError(error);
};
