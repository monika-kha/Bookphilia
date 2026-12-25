
import { supabase } from './supabase'

export interface ReadingSession {
  id: string
  user_id: string
  user_book_id: string
  started_at: string
  ended_at: string | null
  duration_seconds: number
  pages_read: number
  created_at: string
  updated_at: string
}

export interface CreateReadingSession {
  userBookId: string
  startedAt: string
  endedAt?: string
  durationSeconds: number
  pagesRead: number
}

export async function getMyReadingSessions(): Promise<ReadingSession[]> {
  const { data, error } = await supabase
    .from('reading_sessions')
    .select('*')
    .order('started_at', { ascending: false })
    .limit(100)

  if (error) {
    throw new Error(`Failed to fetch reading sessions: ${error.message}`)
  }

  return (data ?? []) as ReadingSession[]
}

export async function createReadingSession(
  session: CreateReadingSession,
): Promise<ReadingSession> {
  if (
    !Number.isInteger(session.durationSeconds) ||
    session.durationSeconds < 0 ||
    !Number.isInteger(session.pagesRead) ||
    session.pagesRead < 0
  ) {
    throw new Error('Duration and pages read must be non-negative integers.')
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError || !userData.user) {
    throw new Error('You must be signed in to save a reading session.')
  }

  const { data, error } = await supabase
    .from('reading_sessions')
    .insert({
      user_id: userData.user.id,
      user_book_id: session.userBookId,
      started_at: session.startedAt,
      ended_at: session.endedAt ?? null,
      duration_seconds: session.durationSeconds,
      pages_read: session.pagesRead,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Failed to save reading session: ${error.message}`)
  }

  return data as ReadingSession
}

export async function deleteReadingSession(
  sessionId: string,
): Promise<void> {
  const { error } = await supabase
    .from('reading_sessions')
    .delete()
    .eq('id', sessionId)

  if (error) {
    throw new Error(`Failed to delete reading session: ${error.message}`)
  }
}
