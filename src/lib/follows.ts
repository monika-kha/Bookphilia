
import { supabase } from './supabase'

export interface UserFollow {
  follower_id: string
  following_id: string
  created_at: string
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw new Error('You must be signed in to manage connections.')
  }

  return data.user.id
}

export async function followUser(userId: string): Promise<void> {
  const currentUserId = await getCurrentUserId()

  if (currentUserId === userId) {
    throw new Error('You cannot follow yourself.')
  }

  const { error } = await supabase
    .from('user_follows')
    .insert({
      follower_id: currentUserId,
      following_id: userId,
    })

  if (error) {
    throw new Error(`Failed to follow user: ${error.message}`)
  }
}

export async function unfollowUser(userId: string): Promise<void> {
  const currentUserId = await getCurrentUserId()

  const { error } = await supabase
    .from('user_follows')
    .delete()
    .eq('follower_id', currentUserId)
    .eq('following_id', userId)

  if (error) {
    throw new Error(`Failed to unfollow user: ${error.message}`)
  }
}

export async function getMyFollowing(): Promise<UserFollow[]> {
  const currentUserId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('user_follows')
    .select('follower_id, following_id, created_at')
    .eq('follower_id', currentUserId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch following list: ${error.message}`)
  }

  return (data ?? []) as UserFollow[]
}

export async function getMyFollowers(): Promise<UserFollow[]> {
  const currentUserId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('user_follows')
    .select('follower_id, following_id, created_at')
    .eq('following_id', currentUserId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch followers: ${error.message}`)
  }

  return (data ?? []) as UserFollow[]
}
