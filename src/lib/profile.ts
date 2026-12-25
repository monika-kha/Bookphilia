
import { supabase } from './supabase'

export interface UserProfile {
  id: string
  username: string | null
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
  updated_at: string
}

export async function getMyProfile(): Promise<UserProfile> {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser()

  if (userError) throw userError

  if (!user) {
    throw new Error('You must be signed in to view your profile.')
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) throw error

  return data as UserProfile
}

export async function updateMyProfile(
  updates: Pick<UserProfile, 'username' | 'full_name' | 'avatar_url' | 'bio'>,
): Promise<UserProfile> {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser()

  if (userError) throw userError

  if (!user) {
    throw new Error('You must be signed in to update your profile.')
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)
    .select()
    .single()

  if (error) throw error

  return data as UserProfile
}
