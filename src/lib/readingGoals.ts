
import { supabase } from './supabase'

export type GoalType = 'books' | 'pages' | 'minutes'
export type GoalPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface ReadingGoal {
  id: string
  user_id: string
  goal_type: GoalType
  target_value: number
  period: GoalPeriod
  start_date: string
  end_date: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateReadingGoal {
  goal_type: GoalType
  target_value: number
  period: GoalPeriod
  start_date: string
  end_date?: string | null
  is_active?: boolean
}

export async function getMyReadingGoals(): Promise<ReadingGoal[]> {
  const { data, error } = await supabase
    .from('reading_goals')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to fetch reading goals: ${error.message}`)
  }

  return (data ?? []) as ReadingGoal[]
}

export async function createReadingGoal(
  goal: CreateReadingGoal,
): Promise<ReadingGoal> {
  if (!Number.isInteger(goal.target_value) || goal.target_value <= 0) {
    throw new Error('Goal target must be a positive integer.')
  }

  if (
    goal.end_date &&
    goal.end_date < goal.start_date
  ) {
    throw new Error('Goal end date cannot be before its start date.')
  }

  const { data, error } = await supabase
    .from('reading_goals')
    .insert(goal)
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to create reading goal: ${error.message}`)
  }

  return data as ReadingGoal
}

export async function updateReadingGoal(
  goalId: string,
  updates: Partial<CreateReadingGoal>,
): Promise<void> {
  if (
    updates.target_value !== undefined &&
    (!Number.isInteger(updates.target_value) || updates.target_value <= 0)
  ) {
    throw new Error('Goal target must be a positive integer.')
  }

  const { error } = await supabase
    .from('reading_goals')
    .update(updates)
    .eq('id', goalId)

  if (error) {
    throw new Error(`Failed to update reading goal: ${error.message}`)
  }
}

export async function deleteReadingGoal(goalId: string): Promise<void> {
  const { error } = await supabase
    .from('reading_goals')
    .delete()
    .eq('id', goalId)

  if (error) {
    throw new Error(`Failed to delete reading goal: ${error.message}`)
  }
}
