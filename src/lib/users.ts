
import { supabase } from './supabase'

export interface PublicUser {
  id: string
  username: string | null
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
}

export async function searchUsers(
  searchTerm: string,
): Promise<PublicUser[]> {
  const term = searchTerm.trim()

  if (!term) {
    return []
  }

  const [usernameResult, nameResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, bio, created_at')
      .ilike('username', `%${term}%`)
      .limit(25),

    supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url, bio, created_at')
      .ilike('full_name', `%${term}%`)
      .limit(25),
  ])

  if (usernameResult.error) {
    throw new Error(`Username search failed: ${usernameResult.error.message}`)
  }

  if (nameResult.error) {
    throw new Error(`Name search failed: ${nameResult.error.message}`)
  }

  const users = new Map<string, PublicUser>()

  for (const user of [...(usernameResult.data ?? []), ...(nameResult.data ?? [])]) {
    users.set(user.id, user as PublicUser)
  }

  return Array.from(users.values()).slice(0, 25)
}

export async function getPublicProfile(
  userId: string,
): Promise<PublicUser> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, avatar_url, bio, created_at')
    .eq('id', userId)
    .single()

  if (error) {
    throw new Error(`Failed to fetch user profile: ${error.message}`)
  }

  return data as PublicUser
}
