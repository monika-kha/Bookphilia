
import { supabase } from './supabase'

export interface MonthlyActivity {
  month: string
  sessions: number
  minutes: number
  pages: number
}

export interface ReadingAnalytics {
  totalSessions: number
  totalMinutes: number
  totalPages: number
  readingDays: number
  currentStreak: number
  longestStreak: number
  monthlyActivity: MonthlyActivity[]
}

interface SessionRecord {
  id: string
  started_at: string
  duration_seconds: number
  pages_read: number
}

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getMonthKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')

  return `${year}-${month}`
}

function calculateStreaks(dateKeys: string[]): {
  currentStreak: number
  longestStreak: number
} {
  const sortedDates = [...new Set(dateKeys)].sort()

  if (sortedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  const dateSet = new Set(sortedDates)
  let longestStreak = 0
  let runningStreak = 0
  let previousDate: Date | null = null

  for (const key of sortedDates) {
    const currentDate = new Date(`${key}T00:00:00`)

    if (
      previousDate &&
      (currentDate.getTime() - previousDate.getTime()) / 86400000 === 1
    ) {
      runningStreak++
    } else {
      runningStreak = 1
    }

    longestStreak = Math.max(longestStreak, runningStreak)
    previousDate = currentDate
  }

  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  let currentStreak = 0
  let checkDate = new Date(today)

  if (!dateSet.has(getLocalDateKey(checkDate))) {
    checkDate = yesterday
  }

  while (dateSet.has(getLocalDateKey(checkDate))) {
    currentStreak++
    checkDate.setDate(checkDate.getDate() - 1)
  }

  return { currentStreak, longestStreak }
}

export async function getMyReadingAnalytics(): Promise<ReadingAnalytics> {
  const sessions: SessionRecord[] = []
  const pageSize = 500
  let offset = 0

  while (true) {
    const { data, error } = await supabase
      .from('reading_sessions')
      .select('id, started_at, duration_seconds, pages_read')
      .order('started_at', { ascending: true })
      .order('id', { ascending: true })
      .range(offset, offset + pageSize - 1)

    if (error) {
      throw new Error(`Failed to fetch reading analytics: ${error.message}`)
    }

    const batch = (data ?? []) as SessionRecord[]
    sessions.push(...batch)

    if (batch.length < pageSize) {
      break
    }

    offset += pageSize
  }

  const dateKeys = sessions.map((session) =>
    getLocalDateKey(new Date(session.started_at)),
  )

  const streaks = calculateStreaks(dateKeys)

  const monthlyMap = new Map<string, MonthlyActivity>()
  const now = new Date()

  for (let offset = 11; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const key = getMonthKey(date)

    monthlyMap.set(key, {
      month: key,
      sessions: 0,
      minutes: 0,
      pages: 0,
    })
  }

  let totalSeconds = 0
  let totalPages = 0

  for (const session of sessions) {
    const duration = Math.max(0, session.duration_seconds ?? 0)
    const pages = Math.max(0, session.pages_read ?? 0)

    totalSeconds += duration
    totalPages += pages

    const key = getMonthKey(new Date(session.started_at))
    const activity = monthlyMap.get(key)

    if (activity) {
      activity.sessions++
      activity.minutes += duration / 60
      activity.pages += pages
    }
  }

  return {
    totalSessions: sessions.length,
    totalMinutes: Math.round(totalSeconds / 60),
    totalPages,
    readingDays: new Set(dateKeys).size,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    monthlyActivity: Array.from(monthlyMap.values()).map((activity) => ({
      ...activity,
      minutes: Math.round(activity.minutes),
    })),
  }
}
