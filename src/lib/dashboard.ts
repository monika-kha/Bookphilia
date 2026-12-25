
import { getMyBooks } from './bookshelf'
import { getMyReadingAnalytics } from './readingAnalytics'
import { getMyReadingGoals } from './readingGoals'
import { getMyAchievements } from './achievements'
import { getUnreadNotifications } from './notifications'

export async function getDashboardData() {
  const [
    books,
    analytics,
    goals,
    achievements,
    notifications,
  ] = await Promise.all([
    getMyBooks(),
    getMyReadingAnalytics(),
    getMyReadingGoals(),
    getMyAchievements(),
    getUnreadNotifications(),
  ])

  const currentlyReading = books.filter(
    (book) => book.status === 'currently_reading',
  )

  const completedBooks = books.filter(
    (book) => book.status === 'completed',
  )

  const wantToRead = books.filter(
    (book) => book.status === 'want_to_read',
  )

  const activeGoals = goals.filter((goal) => goal.is_active)

  return {
    summary: {
      totalBooks: books.length,
      currentlyReading: currentlyReading.length,
      completedBooks: completedBooks.length,
      wantToRead: wantToRead.length,
      totalReadingMinutes: analytics.totalMinutes,
      totalPagesRead: analytics.totalPages,
      currentStreak: analytics.currentStreak,
      longestStreak: analytics.longestStreak,
      unreadNotifications: notifications.length,
    },
    currentlyReading,
    completedBooks,
    wantToRead,
    activeGoals,
    achievements,
    notifications,
    analytics,
  }
}

export type DashboardData = Awaited<
  ReturnType<typeof getDashboardData>
>
