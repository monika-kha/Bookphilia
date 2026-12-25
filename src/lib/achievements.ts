
import { supabase } from './supabase'

export interface Achievement {
  id: string
  code: string
  name: string
  description: string | null
  icon: string | null
  points: number
}

export interface UserAchievement {
  user_id: string
  achievement_id: string
  earned_at: string
}

export async function getAllAchievements(): Promise<Achievement[]> {
  const { data, error } = await supabase
    .from('achievements')
    .select('id, code, name, description, icon, points')
    .order('points', { ascending: true })

  if (error) {
    throw new Error(`Failed to fetch achievements: ${error.message}`)
  }

  return (data ?? []) as Achievement[]
}

export async function getMyAchievements(): Promise<UserAchievement[]> {
  const { data, error } = await supabase
    .from('user_achievements')
    .select('user_id, achievement_id, earned_at')
    .order('earned_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch earned achievements: ${error.message}`)
  }

  return (data ?? []) as UserAchievement[]
}
